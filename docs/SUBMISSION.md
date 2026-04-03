# BinderProof Submission

## One-Line Pitch

BinderProof proves a small contractor insurance compliance claim with a real Midnight Compact contract while exposing only minimal public verifier state and a narrow contractor-released local-session insurer summary.

## Problem

Contractors often need to prove insurance compliance without sharing full worker-level policy and operational details. Screenshot- and PDF-based review leaks too much information, is hard to verify, and does not give a clean public/private boundary.

## Solution

BinderProof submits a small underwriting dataset into a real Compact attestation circuit, stores only a minimal disclosed public result on the ledger, and lets a contractor release a reduced insurer summary through a local disclosure token for review.

## Why Midnight

Compact lets the contract evaluate private attestation inputs while disclosing only the verifier-facing result fields that need to be public. In this repo, those public fields are `attestationCompliant`, `attestationReasonCode`, and `attestationSequence`, read by contract address through the local indexer.

## Track Fit

Identity & Governance: BinderProof focuses on compliance verification, controlled disclosure boundaries, and reviewer-facing governance checks around what each party can and cannot learn.

## What Is Real Today

- A real BinderProof Compact contract in `contracts/binderproof.compact`.
- Real local proof-backed contract submission and public ledger reads.
- A contractor panel, public verifier panel, and insurer disclosure panel.
- A local-session disclosure token flow that returns only pass/fail summary fields.
- Contract tests covering the compliant path and reason codes `1` through `4`.

## Privacy Boundary

- Public verifier sees only `contractAddress`, `attestationCompliant`, `attestationReasonCode`, and `attestationSequence`.
- Insurer disclosure returns only `contractAddress`, `attestationSequence`, `certificationPassed`, `trainingPassed`, `inspectionPassed`, and `incidentPassed`.
- Raw worker-level rows are never returned by `/api/verifier/read` or `/api/insurer/disclosure/read`.
- This hackathon build does not implement chain-enforced insurer ACLs or Midnight-native selective disclosure for the insurer panel.

## Local Run Instructions

Run from WSL bash at the repo root.

```bash
nvm use 22
node -v
yarn install
yarn contract:compile
yarn env:up
yarn app:dev
```

Open `http://127.0.0.1:4173`, run the contractor submission, fetch the public verifier result, release the insurer summary token, and fetch that summary in the insurer panel. When done, stop the app with `Ctrl+C` and run `yarn env:down`.

For a terminal-only happy path after `yarn env:up`, run `yarn demo:attestation`.

## Project Limitations

- The underwriting schema is intentionally tiny and mocked.
- The app does not verify insurer identity, contractor identity, or signed policy issuance.
- The insurer disclosure token is local-memory state, not chain state.
- There is no deployed shared environment or long-lived contract address packaged here.
- The insurer panel demonstrates a bounded local summary read, not chain-level authorization or revocation.

