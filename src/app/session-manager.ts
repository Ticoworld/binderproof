import { randomUUID } from 'node:crypto';
import type { ContractAddress } from '@midnight-ntwrk/compact-runtime';

import type {
  AttestationInput,
  AttestationSession,
  PublicAttestationResult,
} from '../attestation-flow.js';
import {
  createAttestationSession,
  createHarnessLogger,
} from '../attestation-flow.js';

const APP_SEED =
  '0000000000000000000000000000000000000000000000000000000000000002';

export type InsurerDisclosureSummary = {
  contractAddress: ContractAddress;
  attestationSequence: bigint;
  certificationPassed: boolean;
  trainingPassed: boolean;
  inspectionPassed: boolean;
  incidentPassed: boolean;
};

export type InsurerDisclosureGrant = {
  disclosureToken: string;
  summary: InsurerDisclosureSummary;
};

type LatestSubmission = {
  input: AttestationInput;
  result: PublicAttestationResult;
};

function buildInsurerSummary(
  input: AttestationInput,
  result: PublicAttestationResult,
): InsurerDisclosureSummary {
  return {
    contractAddress: result.contractAddress,
    attestationSequence: result.attestationSequence,
    certificationPassed: input.workers.every((worker) => worker.certificationValid),
    trainingPassed: input.workers.every((worker) => worker.trainingComplete),
    inspectionPassed: input.inspectionCurrent,
    incidentPassed: !input.hasRecentSeriousIncident,
  };
}

export class AttestationSessionManager {
  private readonly privateStateId = `BinderProofAppState-${Date.now()}`;
  private sessionPromise: Promise<AttestationSession> | null = null;
  private latestContractAddress: ContractAddress | null = null;
  private latestSubmission: LatestSubmission | null = null;
  private latestDisclosureGrant: InsurerDisclosureGrant | null = null;

  async submit(input: AttestationInput): Promise<PublicAttestationResult> {
    const session = await this.getOrCreateSession();
    const result = await session.submitAttestation(input);
    this.latestContractAddress = result.contractAddress;
    this.latestSubmission = { input, result };
    this.latestDisclosureGrant = null;
    return result;
  }

  getLatestContractAddress(): ContractAddress | null {
    return this.latestContractAddress;
  }

  authorizeInsurerDisclosure(): InsurerDisclosureGrant {
    if (this.latestSubmission === null) {
      throw new Error('Submit an attestation before releasing an insurer disclosure summary.');
    }

    this.latestDisclosureGrant = {
      disclosureToken: randomUUID(),
      summary: buildInsurerSummary(
        this.latestSubmission.input,
        this.latestSubmission.result,
      ),
    };

    return this.latestDisclosureGrant;
  }

  readInsurerDisclosure(disclosureToken: string): InsurerDisclosureSummary | null {
    if (this.latestDisclosureGrant === null) {
      return null;
    }

    if (this.latestDisclosureGrant.disclosureToken !== disclosureToken) {
      return null;
    }

    return this.latestDisclosureGrant.summary;
  }

  async stop(): Promise<void> {
    if (this.sessionPromise === null) {
      return;
    }

    try {
      const session = await this.sessionPromise;
      await session.stop();
    } finally {
      this.sessionPromise = null;
      this.latestContractAddress = null;
      this.latestSubmission = null;
      this.latestDisclosureGrant = null;
    }
  }

  private async getOrCreateSession(): Promise<AttestationSession> {
    if (this.sessionPromise === null) {
      this.sessionPromise = createAttestationSession({
        seed: APP_SEED,
        privateStateId: this.privateStateId,
        logger: createHarnessLogger(),
      }).then((session) => {
        this.latestContractAddress = session.contractAddress;
        return session;
      }).catch((error) => {
        this.sessionPromise = null;
        throw error;
      });
    }

    return await this.sessionPromise;
  }
}
