# BinderProof

BinderProof is a Midnight-based foundation for proving contractor insurance compliance without exposing full policy details.

Track: Identity & Governance

## Why Midnight

BinderProof needs private inputs, zero-knowledge proof generation, and a small public verification footprint. A standard web app can collect insurance data, but it cannot natively prove compliance while keeping the underlying policy details private. Midnight is required because the product goal depends on Compact circuits, proof generation, and public state that verifiers can trust without seeing full private records.

## Current Status

### Implemented Now

- Repo hardening and BinderProof branding cleanup for safe, user-facing surfaces.
- Phase 1 documentation in `docs/`.
- `.nvmrc` pinned to Node `22`.
- `yarn env:verify` for checking bash, Node, Compact, Docker, and proof-server documentation on port `6300`.
- A real BinderProof Compact contract with a tiny mocked underwriting attestation rule.
- Generated BinderProof managed artifacts and updated TypeScript harness wiring.

### Not Implemented Yet

- Expanded underwriting logic beyond the current tiny mocked dataset.
- Selective disclosure flow.
- Public verifier product flow.
- Deployment to a shared environment or a hackathon contract address.

### Phase Goal

- Keep the first real BinderProof attestation flow small, proof-backed, and honest while later phases add disclosure, UX, and deployment work.

## Local Setup

Use WSL bash for local development. The repository now includes a bash-based verifier and the Midnight toolchain is expected to run from a Unix-like shell.

1. Install or switch to Node `22`.

```bash
nvm install 22
nvm use 22
```

2. Install dependencies.

```bash
yarn install
```

3. Confirm the required local tooling is available.

```bash
compact --version
docker --version
```

4. Run the environment verifier.

```bash
yarn env:verify
```

5. Compile the BinderProof Compact contract artifacts used by the current local harness.

```bash
cd contracts
compact compile binderproof.compact managed/binderproof
cd ..
```

6. Start the local Midnight services when you need the proof stack.

```bash
yarn env:up
```

Local service expectations:

- Proof server: `http://127.0.0.1:6300`
- Indexer: `http://127.0.0.1:8088`
- Node: `ws://127.0.0.1:9944`

7. Run the BinderProof attestation verification.

```bash
yarn test
```

`yarn test` currently verifies the BinderProof attestation circuit with one compliant and one non-compliant mocked underwriting dataset.

8. Shut the local services down when you are done.

```bash
yarn env:down
```

This phase adds the first BinderProof contract logic. Later phases expand the underwriting model, disclosure flow, and deployment story.

## Repo Structure

- `contracts/` contains the BinderProof Compact source and the generated-contract integration point.
- `src/` contains the local TypeScript harness, wallet/provider setup, and BinderProof attestation tests.
- `docs/` contains the product, architecture, phases, and acceptance criteria for the hackathon build.
- `scripts/verify-env.sh` checks the local development prerequisites.
- `compose.yml` defines the local proof server, indexer, and Midnight node.

## Phase Map Summary

- Phase 0: setup and environment baseline.
- Phase 1: repo hardening, docs, branding cleanup, and verification support.
- Phase 2: BinderProof Compact data schema and attestation circuit.
- Phase 3: local compile and proof flow.
- Phase 4: contractor and public verifier interaction.
- Phase 5: insurer disclosure flow.
- Phase 6: submission assets and demo packaging.

See `docs/PHASES.md` for the gated pass/fail criteria.

## Hackathon Submission Checklist

- BinderProof README and docs match the real repo state.
- Node `22`, Compact, Docker, and the local proof stack are verified.
- A real BinderProof Compact contract is added before any claim of product functionality.
- Proof generation is demonstrated against the local proof server.
- Public verifier and insurer flows are backed by real contract behavior, not hard-coded outputs.
- Contract address is only published after real deployment.
- Demo assets match the behavior the repo can actually show.

## Contract Address

Pending deployment. No BinderProof contract address has been produced from this repository yet.
