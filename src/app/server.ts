import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ContractAddress } from '@midnight-ntwrk/compact-runtime';

import type {
  AttestationInput,
  PublicAttestationResult,
} from '../attestation-flow.js';
import { readPublicAttestation } from '../attestation-flow.js';
import {
  getLocalStackStatus,
  getSubmissionUnavailableReason,
  getVerifierUnavailableReason,
} from '../stack-status.js';
import {
  AttestationSessionManager,
  type InsurerDisclosureGrant,
  type InsurerDisclosureSummary,
} from './session-manager.js';

type ContractorSubmitRequest = {
  workerACertificationValid?: unknown;
  workerATrainingComplete?: unknown;
  workerBCertificationValid?: unknown;
  workerBTrainingComplete?: unknown;
  inspectionCurrent?: unknown;
  hasRecentSeriousIncident?: unknown;
};

type VerifierReadRequest = {
  contractAddress?: unknown;
};

type InsurerReadRequest = {
  disclosureToken?: unknown;
};

const HOST = '127.0.0.1';
const PORT = Number(process.env['BINDERPROOF_APP_PORT'] ?? '4173');
const STATIC_DIR = fileURLToPath(new URL('./public', import.meta.url));
const sessionManager = new AttestationSessionManager();

class RequestValidationError extends Error {}
class DisclosureStateError extends Error {}

function asBoolean(
  value: unknown,
  fieldName: string,
): boolean {
  if (typeof value !== 'boolean') {
    throw new RequestValidationError(`${fieldName} must be a boolean.`);
  }

  return value;
}

function serializePublicAttestation(
  result: PublicAttestationResult,
): Record<string, boolean | number | string> {
  return {
    contractAddress: result.contractAddress,
    attestationCompliant: result.attestationCompliant,
    attestationReasonCode: Number(result.attestationReasonCode),
    attestationSequence: Number(result.attestationSequence),
  };
}

function serializeInsurerDisclosure(
  summary: InsurerDisclosureSummary,
): Record<string, boolean | number | string> {
  return {
    contractAddress: summary.contractAddress,
    attestationSequence: Number(summary.attestationSequence),
    certificationPassed: summary.certificationPassed,
    trainingPassed: summary.trainingPassed,
    inspectionPassed: summary.inspectionPassed,
    incidentPassed: summary.incidentPassed,
  };
}

function sendJson(
  response: ServerResponse,
  statusCode: number,
  payload: unknown,
): void {
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  response.end(JSON.stringify(payload));
}

function sendText(
  response: ServerResponse,
  statusCode: number,
  message: string,
): void {
  response.writeHead(statusCode, {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'no-store',
  });
  response.end(message);
}

async function readJsonBody<T>(
  request: IncomingMessage,
): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  if (chunks.length === 0) {
    return {} as T;
  }

  const rawBody = Buffer.concat(chunks).toString('utf8');
  try {
    return JSON.parse(rawBody) as T;
  } catch {
    throw new RequestValidationError('Request body must be valid JSON.');
  }
}

async function serveStaticAsset(
  response: ServerResponse,
  assetPath: string,
  contentType: string,
): Promise<void> {
  try {
    const filePath = path.join(STATIC_DIR, assetPath);
    const content = await readFile(filePath);
    response.writeHead(200, {
      'content-type': contentType,
      'cache-control': 'no-store',
    });
    response.end(content);
  } catch {
    sendText(response, 404, 'Not found.');
  }
}

function parseSubmitRequest(body: ContractorSubmitRequest): AttestationInput {
  return {
    workers: [
      {
        certificationValid: asBoolean(
          body.workerACertificationValid,
          'workerACertificationValid',
        ),
        trainingComplete: asBoolean(
          body.workerATrainingComplete,
          'workerATrainingComplete',
        ),
      },
      {
        certificationValid: asBoolean(
          body.workerBCertificationValid,
          'workerBCertificationValid',
        ),
        trainingComplete: asBoolean(
          body.workerBTrainingComplete,
          'workerBTrainingComplete',
        ),
      },
    ],
    inspectionCurrent: asBoolean(body.inspectionCurrent, 'inspectionCurrent'),
    hasRecentSeriousIncident: asBoolean(
      body.hasRecentSeriousIncident,
      'hasRecentSeriousIncident',
    ),
  };
}

function parseVerifierRequest(
  body: VerifierReadRequest,
): ContractAddress | null {
  if (body.contractAddress === undefined || body.contractAddress === null) {
    return null;
  }

  if (typeof body.contractAddress !== 'string') {
    throw new RequestValidationError('contractAddress must be a string.');
  }

  const trimmed = body.contractAddress.trim();
  if (!trimmed) {
    return null;
  }

  return trimmed as ContractAddress;
}

function parseDisclosureToken(body: InsurerReadRequest): string {
  if (typeof body.disclosureToken !== 'string') {
    throw new RequestValidationError('disclosureToken must be a string.');
  }

  const disclosureToken = body.disclosureToken.trim();
  if (!disclosureToken) {
    throw new RequestValidationError('disclosureToken must be a non-empty string.');
  }

  return disclosureToken;
}

async function validateDisclosureSequence(
  summary: InsurerDisclosureSummary,
): Promise<void> {
  const publicResult = await readPublicAttestation(summary.contractAddress);
  if (publicResult.attestationSequence !== summary.attestationSequence) {
    throw new DisclosureStateError(
      `Insurer disclosure is stale for contract ${summary.contractAddress}; submit a fresh disclosure grant for sequence ${publicResult.attestationSequence.toString()}.`,
    );
  }
}

async function handleStatus(
  response: ServerResponse,
): Promise<void> {
  const stack = await getLocalStackStatus();
  sendJson(response, 200, {
    stack,
    latestContractAddress: sessionManager.getLatestContractAddress(),
  });
}

async function handleContractorSubmit(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  try {
    const stack = await getLocalStackStatus();
    const unavailableReason = getSubmissionUnavailableReason(stack);
    if (unavailableReason !== null) {
      sendJson(response, 503, {
        error: `Local stack is not ready for contractor submissions. ${unavailableReason}`,
        stack,
      });
      return;
    }

    const body = await readJsonBody<ContractorSubmitRequest>(request);
    const input = parseSubmitRequest(body);
    const result = await sessionManager.submit(input);

    sendJson(response, 200, {
      result: serializePublicAttestation(result),
      latestContractAddress: sessionManager.getLatestContractAddress(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Attestation submission failed.';
    const statusCode = error instanceof RequestValidationError ? 400 : 500;
    sendJson(response, statusCode, { error: message });
  }
}

async function handleVerifierRead(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  try {
    const stack = await getLocalStackStatus();
    const unavailableReason = getVerifierUnavailableReason(stack);
    if (unavailableReason !== null) {
      sendJson(response, 503, {
        error: `Public verifier read is unavailable. ${unavailableReason}`,
        stack,
      });
      return;
    }

    const body = await readJsonBody<VerifierReadRequest>(request);
    const requestedContractAddress = parseVerifierRequest(body);
    const contractAddress =
      requestedContractAddress ?? sessionManager.getLatestContractAddress();

    if (contractAddress === null) {
      sendJson(response, 400, {
        error: 'Enter a contract address or submit an attestation in this local session first.',
      });
      return;
    }

    const result = await readPublicAttestation(contractAddress);
    sendJson(response, 200, {
      result: serializePublicAttestation(result),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Public verifier read failed.';
    const statusCode = error instanceof RequestValidationError ? 400 : 500;
    sendJson(response, statusCode, { error: message });
  }
}

async function handleInsurerDisclosureGrant(
  response: ServerResponse,
): Promise<void> {
  try {
    const stack = await getLocalStackStatus();
    const unavailableReason = getVerifierUnavailableReason(stack);
    if (unavailableReason !== null) {
      sendJson(response, 503, {
        error: `Insurer disclosure is unavailable. ${unavailableReason}`,
        stack,
      });
      return;
    }

    if (sessionManager.getLatestContractAddress() === null) {
      sendJson(response, 400, {
        error: 'Submit an attestation before releasing an insurer disclosure summary.',
      });
      return;
    }

    const grant: InsurerDisclosureGrant = sessionManager.authorizeInsurerDisclosure();
    await validateDisclosureSequence(grant.summary);

    sendJson(response, 200, {
      disclosureToken: grant.disclosureToken,
      disclosure: serializeInsurerDisclosure(grant.summary),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Insurer disclosure authorization failed.';
    const statusCode = error instanceof DisclosureStateError ? 409 : 500;
    sendJson(response, statusCode, { error: message });
  }
}

async function handleInsurerDisclosureRead(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  try {
    const stack = await getLocalStackStatus();
    const unavailableReason = getVerifierUnavailableReason(stack);
    if (unavailableReason !== null) {
      sendJson(response, 503, {
        error: `Insurer disclosure is unavailable. ${unavailableReason}`,
        stack,
      });
      return;
    }

    const body = await readJsonBody<InsurerReadRequest>(request);
    const disclosureToken = parseDisclosureToken(body);
    const summary = sessionManager.readInsurerDisclosure(disclosureToken);

    if (summary === null) {
      sendJson(response, 404, {
        error: 'No insurer disclosure summary was found for that disclosure token.',
      });
      return;
    }

    await validateDisclosureSequence(summary);

    sendJson(response, 200, {
      disclosure: serializeInsurerDisclosure(summary),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Insurer disclosure read failed.';
    const statusCode =
      error instanceof RequestValidationError
        ? 400
        : error instanceof DisclosureStateError
          ? 409
          : 500;
    sendJson(response, statusCode, { error: message });
  }
}

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url ?? '/', `http://${HOST}:${PORT}`);
  const route = requestUrl.pathname;
  const method = request.method ?? 'GET';

  if (method === 'GET' && route === '/') {
    await serveStaticAsset(response, 'index.html', 'text/html; charset=utf-8');
    return;
  }

  if (method === 'GET' && route === '/app.css') {
    await serveStaticAsset(response, 'app.css', 'text/css; charset=utf-8');
    return;
  }

  if (method === 'GET' && route === '/app.js') {
    await serveStaticAsset(response, 'app.js', 'text/javascript; charset=utf-8');
    return;
  }

  if (method === 'GET' && route === '/api/status') {
    await handleStatus(response);
    return;
  }

  if (method === 'POST' && route === '/api/contractor/submit') {
    await handleContractorSubmit(request, response);
    return;
  }

  if (method === 'POST' && route === '/api/verifier/read') {
    await handleVerifierRead(request, response);
    return;
  }

  if (method === 'POST' && route === '/api/insurer/disclosure/grant') {
    await handleInsurerDisclosureGrant(response);
    return;
  }

  if (method === 'POST' && route === '/api/insurer/disclosure/read') {
    await handleInsurerDisclosureRead(request, response);
    return;
  }

  sendText(response, 404, 'Not found.');
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(
      `BinderProof app could not start because http://${HOST}:${PORT} is already in use.`,
    );
    process.exit(1);
  }

  console.error('BinderProof app failed to start.');
  console.error(error);
  process.exit(1);
});

let shuttingDown = false;

async function stopServer(signal: string): Promise<void> {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log(`Shutting down BinderProof app after ${signal}...`);

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  await sessionManager.stop();
}

process.on('SIGINT', () => {
  void stopServer('SIGINT').finally(() => process.exit(0));
});

process.on('SIGTERM', () => {
  void stopServer('SIGTERM').finally(() => process.exit(0));
});

server.listen(PORT, HOST, () => {
  console.log(`BinderProof app listening at http://${HOST}:${PORT}`);
});
