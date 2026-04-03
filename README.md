# BinderProof

BinderProof is a Midnight hackathon proof-of-compliance demo: a contractor submits a small underwriting dataset into a real Compact contract, public verifiers read only the minimal disclosed ledger result, and an insurer can read a narrow contractor-released local-session summary.

Track: Identity & Governance

## What Is Real Today

- A real `contracts/binderproof.compact` attestation circuit that evaluates two worker records plus inspection and incident booleans.
- Real local proof-backed submission and public ledger reads through the Midnight local stack.
- A minimal local web app with three reviewer surfaces:
- Contractor panel for submitting the mocked underwriting dataset.
- Public verifier panel for reading disclosed public contract state.
- Insurer disclosure panel for reading a contractor-issued local-session summary token.
- Deterministic scripts for contract compilation, stack startup/shutdown, app startup, a terminal demo, and contract tests.

## Privacy Boundary

- Public verifier sees only minimal public ledger state: `contractAddress`, `attestationCompliant`, `attestationReasonCode`, and `attestationSequence`.
- Insurer disclosure is a local-session contractor-authorized summary tied to a disclosure token and the latest attestation sequence.
- Raw worker-level rows are never returned by verifier or insurer endpoints.
- Worker rows and the two private booleans are contract inputs, not public ledger rows.
- This repo does not implement chain-enforced insurer-only disclosure or Midnight-native selective disclosure to the insurer panel.

## Why Midnight

BinderProof uses Compact to keep the underwriting inputs off public ledger state while disclosing only the pass/fail result, reason code, and sequence counter needed by a verifier. That gives the demo a real public/private split at the contract boundary without pretending the insurer panel has chain-level ACLs that are not implemented here.

## Judge Quickstart

Run these from WSL bash at the repo root.

```bash
nvm use 22
node -v
yarn install
yarn contract:compile
yarn env:up
yarn app:dev
```

Open `http://127.0.0.1:4173`, then:

- In Contractor panel, keep all checks passing and click `Submit attestation`.
- Click `Use latest in verifier`, then in Public verifier panel click `Fetch public result`.
- Click `Release insurer summary`, then in Insurer disclosure panel click `Fetch insurer summary`.

Stop the app with `Ctrl+C`, then tear down the local stack:

```bash
yarn env:down
```

For a terminal-only proof-backed happy path after `yarn env:up`, run:

```bash
yarn demo:attestation
```

## Local Runbook

### 1. Environment

```bash
nvm use 22
yarn install
yarn env:verify
```

Expected local services after startup:

- Proof server: `http://127.0.0.1:6300`
- Indexer: `http://127.0.0.1:8088`
- Node: `ws://127.0.0.1:9944`

### 2. Compile and Test

```bash
yarn contract:compile
yarn env:up
yarn test:attestation
```

`yarn test:attestation` recompiles the contract, requires the local stack, and runs the attestation suite against the real Compact contract path.

### 3. Run the App

```bash
yarn app:dev
```

The app serves `http://127.0.0.1:4173`.

### 4. Shut Down

```bash
yarn env:down
```

## Demo Data and Reason Codes

Contract inputs:

- `workerACertificationValid`
- `workerATrainingComplete`
- `workerBCertificationValid`
- `workerBTrainingComplete`
- `inspectionCurrent`
- `hasRecentSeriousIncident`

Public reason codes:

| Code | Meaning |
| --- | --- |
| `0` | Compliant |
| `1` | At least one worker certification is invalid |
| `2` | At least one worker training requirement is incomplete |
| `3` | Inspection is not current |
| `4` | A recent serious incident is present |

Insurer summary fields:

- `contractAddress`
- `attestationSequence`
- `certificationPassed`
- `trainingPassed`
- `inspectionPassed`
- `incidentPassed`

## Known Limits

- The underwriting model is intentionally tiny and mocked for a hackathon demo.
- There is no insurer signature, insurer identity registry, or production credential issuance flow.
- The insurer disclosure token is stored in local server memory and resets when the app process restarts.
- There is no shared testnet/preprod deployment or published contract address in this repo.
- The app demonstrates a bounded local review flow, not production authorization, revocation, or audit policy.

## Repo Map

- `contracts/` contains the BinderProof Compact source and generated TypeScript contract bindings.
- `src/` contains the TypeScript contract harness, local app server, stack checks, and tests.
- `src/app/public/` contains the static demo UI for contractor, verifier, and insurer flows.
- `scripts/` contains compile, demo, stack, and test helpers.
- `docs/` contains the submission package and phase/project notes.
- `compose.yml` defines the local proof server, indexer, and Midnight node.

## Submission Docs

- `docs/SUBMISSION.md` for the one-page submission summary and privacy boundary.
- `docs/DEMO.md` for the 2-3 minute demo script and exact click sequence.
- `docs/PITCH_DECK.md` for a 6-8 slide deck outline.
- `docs/JUDGING.md` for judge criteria mapping and implementation boundaries.
- `docs/PHASES.md` for the historical gated phase plan.
