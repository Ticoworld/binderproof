import { WebSocket } from 'ws';
import { setNetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import {
  deployContract,
  submitCallTx,
} from '@midnight-ntwrk/midnight-js-contracts';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import type { ContractAddress } from '@midnight-ntwrk/compact-runtime';
import pino, { type Logger } from 'pino';
import type { EnvironmentConfiguration } from '@midnight-ntwrk/testkit-js';
import type { PublicDataProvider } from '@midnight-ntwrk/midnight-js-types';

import { getConfig } from './config.js';
import { MidnightWalletProvider, syncWallet } from './wallet.js';
import { buildProviders, type BinderProofProviders } from './providers.js';
import {
  CompiledBinderProofContract,
  ledger,
  type WorkerSet,
  zkConfigPath,
} from '../contracts/index.js';

// Required for GraphQL subscriptions in Node.js.
// @ts-expect-error WebSocket global assignment for apollo
globalThis.WebSocket = WebSocket;

export type AttestationInput = {
  workers: WorkerSet;
  inspectionCurrent: boolean;
  hasRecentSeriousIncident: boolean;
};

export type PublicAttestationResult = {
  contractAddress: ContractAddress;
  attestationCompliant: boolean;
  attestationReasonCode: bigint;
  attestationSequence: bigint;
};

export type AttestationSession = {
  contractAddress: ContractAddress;
  providers: BinderProofProviders;
  submitAttestation(input: AttestationInput): Promise<PublicAttestationResult>;
  readLedger(): Promise<PublicAttestationResult>;
  stop(): Promise<void>;
};

type CreateAttestationSessionOptions = {
  seed: string;
  privateStateId: string;
  logger?: Logger;
};

function buildEnvironmentConfiguration(): EnvironmentConfiguration {
  const config = getConfig();

  return {
    walletNetworkId: config.networkId,
    networkId: config.networkId,
    indexer: config.indexer,
    indexerWS: config.indexerWS,
    node: config.node,
    nodeWS: config.nodeWS,
    faucet: config.faucet,
    proofServer: config.proofServer,
  };
}

async function readAttestationLedger(
  publicDataProvider: Pick<PublicDataProvider, 'queryContractState'>,
  contractAddress: ContractAddress,
): Promise<PublicAttestationResult> {
  const state = await publicDataProvider.queryContractState(contractAddress);
  if (state === null) {
    throw new Error(`BinderProof ledger state was not found for contract ${contractAddress}`);
  }

  const publicLedger = ledger(state.data);
  return {
    contractAddress,
    attestationCompliant: publicLedger.attestationCompliant,
    attestationReasonCode: publicLedger.attestationReasonCode,
    attestationSequence: publicLedger.attestationSequence,
  };
}

export function createHarnessLogger(
  level: string = process.env['LOG_LEVEL'] ?? 'info',
): Logger {
  if (level === 'silent') {
    return pino({ level });
  }

  return pino({
    level,
    transport: { target: 'pino-pretty' },
  });
}

export async function readPublicAttestation(
  contractAddress: ContractAddress,
): Promise<PublicAttestationResult> {
  const config = getConfig();
  const publicDataProvider = indexerPublicDataProvider(
    config.indexer,
    config.indexerWS,
    WebSocket,
  );

  return await readAttestationLedger(publicDataProvider, contractAddress);
}

export async function createAttestationSession({
  seed,
  privateStateId,
  logger = createHarnessLogger(),
}: CreateAttestationSessionOptions): Promise<AttestationSession> {
  const config = getConfig();
  setNetworkId(config.networkId);

  const wallet = await MidnightWalletProvider.build(
    logger,
    buildEnvironmentConfiguration(),
    seed,
  );
  await wallet.start();
  await syncWallet(logger, wallet.wallet, 600_000);

  const providers = buildProviders(wallet, zkConfigPath, config);
  const deployed: any = await (deployContract as any)(providers, {
    compiledContract: CompiledBinderProofContract,
    privateStateId,
    initialPrivateState: {},
    args: [],
  });

  const contractAddress = deployed.deployTxData.public.contractAddress as ContractAddress;

  return {
    contractAddress,
    providers,
    async submitAttestation(input: AttestationInput): Promise<PublicAttestationResult> {
      await (submitCallTx as any)(providers, {
        compiledContract: CompiledBinderProofContract,
        contractAddress,
        privateStateId,
        circuitId: 'submitAttestation',
        args: [
          input.workers,
          input.inspectionCurrent,
          input.hasRecentSeriousIncident,
        ],
      });

      return await readAttestationLedger(providers.publicDataProvider, contractAddress);
    },
    async readLedger(): Promise<PublicAttestationResult> {
      return await readAttestationLedger(providers.publicDataProvider, contractAddress);
    },
    async stop(): Promise<void> {
      await wallet.stop();
    },
  };
}
