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
- Source-driven BinderProof artifact regeneration and updated TypeScript harness wiring.
- Deterministic local compile, demo, and attestation test commands.
- A minimal local web app for contractor submission, public verifier reads, and contractor-authorized insurer disclosure summaries.

### Not Implemented Yet

- Expanded underwriting logic beyond the current tiny mocked dataset.
- Chain-level insurer-only authorization or private-state selective disclosure.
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

5. Compile the BinderProof contract artifacts from source.

```bash
yarn contract:compile
```

6. Start the local Midnight services.

```bash
yarn env:up
```

Local service expectations:

- Proof server: `http://127.0.0.1:6300`
- Indexer: `http://127.0.0.1:8088`
- Node: `ws://127.0.0.1:9944`

If a healthy proof server is already running on port `6300`, `yarn env:up` reuses it and starts the local node/indexer services.

7. Run the terminal-safe demo proof flow.

```bash
yarn demo:attestation
```

`yarn demo:attestation` recompiles BinderProof from source, deploys the contract, submits one compliant mocked underwriting dataset, and prints the minimal public ledger result as JSON.

8. Run the BinderProof attestation test suite.

```bash
yarn test:attestation
```

The attestation tests cover the compliant path plus each current failure reason code against the real Compact contract.

9. Start the local BinderProof app.

```bash
yarn app:dev
```

The app serves a contractor panel and a public verifier panel at `http://127.0.0.1:4173`.
It also serves a narrow insurer disclosure panel backed by a contractor-issued local disclosure token.

10. Use the contractor panel to submit the current mocked underwriting dataset.

- worker A certification valid
- worker A training complete
- worker B certification valid
- worker B training complete
- inspection current
- has recent serious incident

The contractor result shows only:

- `contractAddress`
- `attestationCompliant`
- `attestationReasonCode`
- `attestationSequence`

11. Use the public verifier panel to fetch the same contract address from the real public ledger.

You can paste a contract address manually or reuse the latest local-session address from the contractor result.

12. Release a limited insurer summary from the contractor panel, then read it in the insurer panel using the disclosure token.

The insurer summary returns only:

- `contractAddress`
- `attestationSequence`
- `certificationPassed`
- `trainingPassed`
- `inspectionPassed`
- `incidentPassed`

It does not return worker-level rows or raw worker-level inputs.
This is a contractor-authorized local app-session disclosure tied to the latest contract sequence, not a chain-enforced insurer ACL.

13. Shut the local services down when you are done.

```bash
yarn env:down
```

This phase adds the first BinderProof contract logic. Later phases expand the underwriting model, disclosure flow, and deployment story.

## Repo Structure

- `contracts/` contains the BinderProof Compact source and the generated-contract integration point.
- `src/` contains the local TypeScript harness, wallet/provider setup, and BinderProof attestation tests.
- `docs/` contains the product, architecture, phases, and acceptance criteria for the hackathon build.
- `scripts/` contains the environment, compile, demo, and test helpers for the local proof flow.
- `src/app/` contains the minimal local Phase 4 web server and static UI.
- `compose.yml` defines the local proof server, indexer, and Midnight node.

## Phase Map Summary

- Phase 0: setup and environment baseline.
- Phase 1: repo hardening, docs, branding cleanup, and verification support.
- Phase 2: BinderProof Compact data schema and attestation circuit.
- Phase 3: local compile and proof flow.
- Phase 4: contractor and public verifier interaction.
- Phase 5: contractor-authorized insurer summary disclosure.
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
