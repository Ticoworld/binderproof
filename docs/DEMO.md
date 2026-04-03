# BinderProof Demo Script

This is the exact 2-3 minute demo flow for a judge.

## Prerequisites

Run from WSL bash at repo root:

```bash
nvm use 22
yarn install
yarn contract:compile
yarn env:up
yarn app:dev
```

Open `http://127.0.0.1:4173`.

## Demo Flow

### 1. Frame the demo in one sentence

Say:

> BinderProof is a small but real Midnight compliance attestation demo: a contractor submits private underwriting booleans into a Compact circuit, a public verifier reads only the disclosed ledger result, and an insurer can read a narrow local-session summary that the contractor releases.

### 2. Show the contractor submission

Clicks:

- In Contractor panel, leave all five positive checks enabled.
- Leave `Has recent serious incident` unchecked.
- Click `Submit attestation`.

Say:

> This transaction goes through the live local BinderProof contract path and writes only the public attestation result, reason code, and sequence to ledger state.

Point at the result fields: `contractAddress`, `attestationCompliant`, `attestationReasonCode`, `attestationSequence`.

### 3. Show the public verifier read

Clicks:

- Click `Use latest in verifier`.
- In Public verifier panel, click `Fetch public result`.

Say:

> The verifier reads the contract's public state by address and sees only the minimal disclosed result. No worker-level rows or raw input booleans are returned by this endpoint.

### 4. Show contractor-controlled insurer summary release

Clicks:

- In Contractor disclosure control, click `Release insurer summary`.
- In Insurer disclosure panel, keep the issued disclosure token.
- Click `Fetch insurer summary`.

Say:

> This insurer view is intentionally narrow: it returns only aggregate pass/fail summary booleans plus the contract address and sequence. It is authorized by a contractor-issued local-session token, not by chain-enforced insurer ACLs.

Point at `Not disclosed / never exposed` and the absence of worker A / worker B raw rows in the insurer result.

### 5. Optional failure-path proof

Clicks:

- Uncheck `Worker A certification valid`.
- Click `Submit attestation`.
- Fetch the public result again.

Say:

> The same contract now emits `attestationCompliant=false` and reason code `1`, which maps to a certification failure. Reason codes `2`, `3`, and `4` cover training, inspection, and recent incident failures.

## What Not To Say

- Do not say insurer disclosure is chain-enforced.
- Do not say this repo implements Midnight-native selective disclosure for the insurer panel.
- Do not say worker rows are encrypted on-chain; they are private contract inputs and are not stored as public ledger rows.
- Do not say an insurer signs or issues the attestation in this demo; the current flow uses a mocked underwriting dataset submitted by the contractor.
- Do not describe this as production-ready identity, revocation, or policy administration.

## Cleanup

Stop the app with `Ctrl+C`, then run:

```bash
yarn env:down
```

