import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { WorkerSet } from '../../contracts/index.js';
import {
  createAttestationSession,
  createHarnessLogger,
  type AttestationSession,
} from '../attestation-flow.js';

const ALICE_SEED =
  '0000000000000000000000000000000000000000000000000000000000000001';
const ALICE_PRIVATE_STATE_ID = 'AliceBinderProofAttestationState';

const COMPLIANT_WORKERS: WorkerSet = [
  { certificationValid: true, trainingComplete: true },
  { certificationValid: true, trainingComplete: true },
];

const CERTIFICATION_FAILURE_WORKERS: WorkerSet = [
  { certificationValid: false, trainingComplete: true },
  { certificationValid: true, trainingComplete: true },
];

const TRAINING_FAILURE_WORKERS: WorkerSet = [
  { certificationValid: true, trainingComplete: false },
  { certificationValid: true, trainingComplete: true },
];

const INSPECTION_FAILURE_WORKERS: WorkerSet = [
  { certificationValid: true, trainingComplete: true },
  { certificationValid: true, trainingComplete: true },
];

const INCIDENT_FAILURE_WORKERS: WorkerSet = [
  { certificationValid: true, trainingComplete: true },
  { certificationValid: true, trainingComplete: true },
];

describe.sequential('BinderProof attestation proof flow', () => {
  let session: AttestationSession;

  beforeAll(async () => {
    session = await createAttestationSession({
      seed: ALICE_SEED,
      privateStateId: ALICE_PRIVATE_STATE_ID,
      logger: createHarnessLogger(),
    });
  });

  afterAll(async () => {
    if (session) {
      await session.stop();
    }
  });

  it('records a compliant attestation result', async () => {
    const state = await session.submitAttestation({
      workers: COMPLIANT_WORKERS,
      inspectionCurrent: true,
      hasRecentSeriousIncident: false,
    });

    expect(state.attestationCompliant).toEqual(true);
    expect(state.attestationReasonCode).toEqual(0n);
    expect(state.attestationSequence).toEqual(1n);
  });

  it('records a certification failure reason code', async () => {
    const state = await session.submitAttestation({
      workers: CERTIFICATION_FAILURE_WORKERS,
      inspectionCurrent: true,
      hasRecentSeriousIncident: false,
    });

    expect(state.attestationCompliant).toEqual(false);
    expect(state.attestationReasonCode).toEqual(1n);
    expect(state.attestationSequence).toEqual(2n);
  });

  it('records a training failure reason code', async () => {
    const state = await session.submitAttestation({
      workers: TRAINING_FAILURE_WORKERS,
      inspectionCurrent: true,
      hasRecentSeriousIncident: false,
    });

    expect(state.attestationCompliant).toEqual(false);
    expect(state.attestationReasonCode).toEqual(2n);
    expect(state.attestationSequence).toEqual(3n);
  });

  it('records an inspection failure reason code', async () => {
    const state = await session.submitAttestation({
      workers: INSPECTION_FAILURE_WORKERS,
      inspectionCurrent: false,
      hasRecentSeriousIncident: false,
    });

    expect(state.attestationCompliant).toEqual(false);
    expect(state.attestationReasonCode).toEqual(3n);
    expect(state.attestationSequence).toEqual(4n);
  });

  it('records a recent serious incident failure reason code', async () => {
    const state = await session.submitAttestation({
      workers: INCIDENT_FAILURE_WORKERS,
      inspectionCurrent: true,
      hasRecentSeriousIncident: true,
    });

    expect(state.attestationCompliant).toEqual(false);
    expect(state.attestationReasonCode).toEqual(4n);
    expect(state.attestationSequence).toEqual(5n);
  });

  it('keeps the attestation sequence aligned with the number of submissions', async () => {
    const state = await session.readLedger();

    expect(state.attestationSequence).toEqual(5n);
  });
});
