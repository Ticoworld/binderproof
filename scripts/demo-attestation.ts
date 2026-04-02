import type { WorkerSet } from '../contracts/index.js';
import {
  createAttestationSession,
  createHarnessLogger,
} from '../src/attestation-flow.js';

const DEMO_SEED =
  '0000000000000000000000000000000000000000000000000000000000000001';
const DEMO_PRIVATE_STATE_ID = 'BinderProofDemoAttestationState';

const COMPLIANT_WORKERS: WorkerSet = [
  { certificationValid: true, trainingComplete: true },
  { certificationValid: true, trainingComplete: true },
];

async function withSuppressedOutput<T>(action: () => Promise<T>): Promise<T> {
  const originalStdoutWrite = process.stdout.write.bind(process.stdout);
  const originalStderrWrite = process.stderr.write.bind(process.stderr);
  const quietWrite = (() => true) as typeof process.stdout.write;

  process.stdout.write = quietWrite;
  process.stderr.write = quietWrite;

  try {
    return await action();
  } finally {
    process.stdout.write = originalStdoutWrite;
    process.stderr.write = originalStderrWrite;
  }
}

async function main(): Promise<void> {
  const result = await withSuppressedOutput(async () => {
    const session = await createAttestationSession({
      seed: DEMO_SEED,
      privateStateId: DEMO_PRIVATE_STATE_ID,
      logger: createHarnessLogger('silent'),
    });

    try {
      return await session.submitAttestation({
        workers: COMPLIANT_WORKERS,
        inspectionCurrent: true,
        hasRecentSeriousIncident: false,
      });
    } finally {
      await session.stop();
    }
  });

  console.log(JSON.stringify({
    contractAddress: result.contractAddress,
    attestationCompliant: result.attestationCompliant,
    attestationReasonCode: Number(result.attestationReasonCode),
    attestationSequence: Number(result.attestationSequence),
  }));
}

main().catch((error: unknown) => {
  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error('BinderProof attestation demo failed.');
  }

  process.exitCode = 1;
});
