# BinderProof Architecture Baseline

## System Components

- `compose.yml` local services: Midnight node, indexer, and proof server.
- TypeScript harness in `src/`: wallet setup, network configuration, and provider wiring.
- Contract integration layer in `contracts/`: the current generated-artifact entry point that will be replaced by BinderProof-specific outputs later.
- Future Compact contract: the source of BinderProof attestation logic and public state rules.
- Future frontend or operator interface: the place where contractors, insurers, and verifiers initiate actions and read results.

## Private Input Boundary

The private boundary will include the insurance facts that should not become public chain state. Examples include policy details, supporting attestation material, and any identity-linked insurance data that is not required for public verification. This phase does not implement that boundary yet, but later phases must keep these inputs private by default and disclose only what is strictly necessary.

## Public State Boundary

The public boundary is limited to the minimum verification-friendly state that a verifier needs. This phase does not lock the final schema, but the public side must stay smaller than the full insurance record. Raw policy contents, broad personal data, and insurer-only review material are not valid public-state candidates.

## Future Compact Contract Responsibility

- Define the BinderProof attestation data schema.
- Enforce the public/private split inside Compact circuits.
- Persist the allowed public verification state.
- Support contractor actions and verifier reads without exposing full private inputs.

## Frontend Responsibility

- Collect user inputs for contractor, insurer, and verifier flows.
- Call the generated contract APIs once they exist.
- Display public verification status honestly.
- Avoid simulating proof outcomes that the contract does not produce.

## Proof Server Responsibility

- Generate proofs for compiled Compact circuits during local development.
- Remain reachable at `http://127.0.0.1:6300` in the local environment defined by `compose.yml`.
- Act as infrastructure only; it does not replace contract logic or business rules.

## Explicitly Out Of Scope For Phase 1

- BinderProof underwriting logic.
- Selective disclosure implementation.
- Contract deployment and production network support.
- A polished frontend experience.
- Any fake contract behavior added just to look feature-complete.
