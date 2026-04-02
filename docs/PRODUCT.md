# BinderProof Product Definition

## User Roles

### Contractor

- Needs to prove required insurance status without handing over a full policy package every time.
- Wants a reusable verification path that can be shown to counterparties or public verifiers.

### Insurer

- Issues or backs the attestation that the contractor is covered.
- Will eventually receive a controlled disclosure flow when additional review is required.

### Public Verifier

- Checks whether the contractor satisfies the public compliance signal exposed by BinderProof.
- Does not need access to the full private insurance record.

## Core Problem

Contractors often have to share too much insurance information to prove a simple compliance fact. Screenshots, PDFs, and manual checks create privacy leakage and weak verification. BinderProof exists to turn that process into a verifiable claim with a clear split between private insurance data and public verification state.

## Exact MVP Claim

The strongest claim this project is allowed to make for the hackathon MVP is:

BinderProof lets a contractor demonstrate an insurer-backed insurance attestation on Midnight while keeping the underlying private insurance data out of public state.

That claim is only valid once the contract, proof flow, and verifier interaction are actually implemented and demonstrated in later phases.

## What Must Be Real

- A real Compact contract for BinderProof.
- A real private/public data boundary with no fake privacy language.
- A real proof flow using the local proof server.
- A real on-chain or publicly queryable verification state.
- A real verifier interaction that reads actual state instead of mocked UI values.

## What Is Intentionally Mocked

- Insurance issuance and policy creation outside the chain flow.
- Identity onboarding and enterprise integrations.
- Payment, claims, and underwriting workflows.
- Frontend polish beyond what is needed for the demo.
- Any production-grade insurer back-office process.

## Demo Story

1. A contractor has an insurer-backed attestation in the BinderProof flow.
2. BinderProof proves the required compliance fact using Midnight tooling.
3. Public verification reveals only the minimum state needed to confirm status.
4. An insurer-specific follow-up flow is shown separately when that phase is implemented.

## What Would Disqualify The Project

- Claiming privacy or selective disclosure without real proof-backed behavior.
- Hard-coding a compliant result in the UI or tests.
- Publishing a fake contract address or fake deployment story.
- Using generic document upload language with no Midnight-specific proof value.
- Leaving the public/private boundary undefined.
