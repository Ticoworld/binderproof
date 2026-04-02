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

export class AttestationSessionManager {
  private readonly privateStateId = `BinderProofAppState-${Date.now()}`;
  private sessionPromise: Promise<AttestationSession> | null = null;
  private latestContractAddress: ContractAddress | null = null;

  async submit(input: AttestationInput): Promise<PublicAttestationResult> {
    const session = await this.getOrCreateSession();
    const result = await session.submitAttestation(input);
    this.latestContractAddress = result.contractAddress;
    return result;
  }

  getLatestContractAddress(): ContractAddress | null {
    return this.latestContractAddress;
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
