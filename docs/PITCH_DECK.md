# BinderProof Pitch Deck Outline

## Slide 1: Title

BinderProof

One-line pitch: prove contractor insurance compliance with a real Midnight Compact attestation while revealing only minimal public verifier state and a narrow contractor-released insurer summary.

## Slide 2: Problem

- Contractors need to prove compliance without dumping full worker or policy details.
- Verifiers need a fast way to trust the result.
- Current document-heavy workflows leak too much information and are easy to spoof.

## Slide 3: Why Current Systems Fail

- PDFs and screenshots expose unnecessary worker-level details.
- Manual review is slow and hard to audit.
- Standard web apps can hide data in a backend, but that does not create a verifiable public/private contract boundary.

## Slide 4: BinderProof Solution

- Contractor submits a small underwriting dataset into a Compact circuit.
- Contract discloses only `attestationCompliant`, `attestationReasonCode`, and `attestationSequence`.
- Public verifier reads those fields from the ledger by contract address.
- Contractor can release a local-session insurer summary token for a bounded follow-up review.

## Slide 5: Why Midnight Matters

- Compact gives a concrete private-input / public-output split at the contract boundary.
- The demo uses real proof-backed contract execution on the local Midnight stack.
- The public verifier flow depends on disclosed ledger state, not mock frontend values.
- Honest boundary: insurer summary disclosure is local-session app logic, not chain-native selective disclosure in this repo.

## Slide 6: Live Flow

- Start local stack and app: `yarn env:up`, `yarn app:dev`.
- Submit a compliant contractor attestation.
- Fetch the public verifier result.
- Release and fetch the insurer summary token.
- Optionally flip one input to show reason code `1`, `2`, `3`, or `4`.

## Slide 7: Privacy Boundary

- Public verifier gets only four minimal public fields.
- Insurer summary gets only aggregate pass/fail booleans plus contract address and sequence.
- Worker-level rows are never returned by verifier or insurer endpoints.
- No chain-enforced insurer-only ACL claim.
- No claim that worker rows are encrypted on-chain.

## Slide 8: Future Work

- Replace the mocked underwriting schema with a richer policy model.
- Add real insurer-issued credentials and identity checks.
- Move from local-session disclosure tokens to an auditable disclosure policy design.
- Deploy to a shared environment once contract addresses, governance, and operational assumptions are defined.

