import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { WebSocket } from 'ws';
import { setNetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import {
  deployContract,
  submitCallTx,
} from '@midnight-ntwrk/midnight-js-contracts';
import type { ContractAddress } from '@midnight-ntwrk/compact-runtime';
import pino from 'pino';

import { getConfig } from '../config.js';
import { MidnightWalletProvider, syncWallet } from '../wallet.js';
import { buildProviders, type BinderProofProviders } from '../providers.js';
import {
  CompiledBinderProofContract,
  ledger,
  type WorkerSet,
  zkConfigPath,
} from '../../contracts/index.js';
import type { EnvironmentConfiguration } from '@midnight-ntwrk/testkit-js';

// Required for GraphQL subscriptions in Node.js
// @ts-expect-error WebSocket global assignment for apollo
globalThis.WebSocket = WebSocket;

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION:', reason);
  console.error('Promise:', promise);
});

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});

const ALICE_SEED =
  '0000000000000000000000000000000000000000000000000000000000000001';
const ALICE_PRIVATE_STATE_ID = 'AliceBinderProofAttestationState';

const COMPLIANT_WORKERS: WorkerSet = [
  { certificationValid: true, trainingComplete: true },
  { certificationValid: true, trainingComplete: true },
];

const INCIDENT_FAILURE_WORKERS: WorkerSet = [
  { certificationValid: true, trainingComplete: true },
  { certificationValid: true, trainingComplete: true },
];

const logger = pino({
  level: process.env['LOG_LEVEL'] ?? 'info',
  transport: { target: 'pino-pretty' },
});

describe('BinderProof attestation contract', () => {
  let aliceWallet: MidnightWalletProvider;
  let aliceProviders: BinderProofProviders;
  let contractAddress: ContractAddress;

  const config = getConfig();

  async function queryLedger(providers: BinderProofProviders) {
    const state = 
      await providers.publicDataProvider.queryContractState(contractAddress);
    expect(state).not.toBeNull();
    return ledger(state!.data);
  }

  beforeAll(async () => {
    setNetworkId(config.networkId);

    const envConfig: EnvironmentConfiguration = {
      walletNetworkId: config.networkId,
      networkId: config.networkId,
      indexer: config.indexer,
      indexerWS: config.indexerWS,
      node: config.node,
      nodeWS: config.nodeWS,
      faucet: config.faucet,
      proofServer: config.proofServer,
    };

    aliceWallet = await MidnightWalletProvider.build(logger, envConfig, ALICE_SEED!);
    await aliceWallet.start();
    await syncWallet(logger, aliceWallet.wallet, 600_000);

    aliceProviders = buildProviders(aliceWallet, zkConfigPath, config);
    logger.info(`Providers initialized. Ready to test!`);
  });

  afterAll(async () => {
    if(aliceWallet) {
      logger.info('Stopping Alice wallet...');
      await aliceWallet.stop();
    }
  });

  it('records a compliant attestation result', async () => {
    logger.info(`Creating private state...`);

    const deployed: any = await (deployContract as any)(aliceProviders, {
      compiledContract: CompiledBinderProofContract,
      privateStateId: ALICE_PRIVATE_STATE_ID,
      initialPrivateState: {},
      args: [],
    });

    logger.info(`Setting the contract address...`);
    contractAddress = deployed.deployTxData.public.contractAddress;
    logger.info(`Contract deployed at: ${contractAddress}`);
    expect(contractAddress).toBeDefined();
    expect(contractAddress.length).toBeGreaterThan(0);

    await (submitCallTx as any)(aliceProviders, {
      compiledContract: CompiledBinderProofContract,
      contractAddress,
      privateStateId: ALICE_PRIVATE_STATE_ID,
      circuitId: 'submitAttestation',
      args: [COMPLIANT_WORKERS, true, false],
    });

    const state = await queryLedger(aliceProviders);
    expect(state.attestationCompliant).toEqual(true);
    expect(state.attestationReasonCode).toEqual(0n);
    expect(state.attestationSequence).toEqual(1n);
  });

  it('records a non-compliant attestation result when there is a recent serious incident', async () => {
    await (submitCallTx as any)(aliceProviders, {
      compiledContract: CompiledBinderProofContract,
      contractAddress,
      privateStateId: ALICE_PRIVATE_STATE_ID,
      circuitId: 'submitAttestation',
      args: [INCIDENT_FAILURE_WORKERS, true, true],
    });

    const state = await queryLedger(aliceProviders);
    expect(state.attestationCompliant).toEqual(false);
    expect(state.attestationReasonCode).toEqual(4n);
    expect(state.attestationSequence).toEqual(2n);
  });
});
