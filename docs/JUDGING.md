# BinderProof Judging Notes

## Judging Criteria Mapping

### Technical implementation

- Real Compact contract: `contracts/binderproof.compact`.
- Real local proof-backed transaction and public ledger reads: `src/attestation-flow.ts`.
- App endpoints return actual contract state for verifier reads and sequence-bound summaries for insurer reads: `src/app/server.ts` and `src/app/session-manager.ts`.
- Test coverage includes compliant and failing reason-code paths: `src/test/binderproof-attestation.test.ts`.

### Track relevance

- Identity & Governance fit comes from a compliance attestation workflow with a clear party-specific disclosure boundary:
- Contractor submits the private inputs.
- Public verifier sees only disclosed public state.
- Insurer gets a narrower contractor-approved local summary instead of full worker rows.

### UX and demo clarity

- Three panels map directly to the three roles.
- The demo works locally from a small set of repeatable commands.
- The reviewer can validate public verifier behavior by reusing the latest contract address and comparing fields across panels.

### Honesty and scope discipline

- The docs explicitly state that insurer disclosure is local-session app logic, not chain-enforced insurer ACLs.
- The docs do not claim Midnight-native selective disclosure for the insurer panel.
- Worker-level rows are not described as encrypted on-chain because they are not public ledger rows.

## What Is Technically Real

- Contract deployment and submit calls against the local Midnight stack.
- Disclosed public ledger state with `attestationCompliant`, `attestationReasonCode`, and `attestationSequence`.
- Public verifier reads by contract address through the indexer.
- Local-session insurer summary grants tied to a disclosure token and checked against the latest sequence.
- Reason codes:
- `0`: compliant
- `1`: certification failure
- `2`: training failure
- `3`: inspection failure
- `4`: recent serious incident

## What Is Intentionally Narrow

- The underwriting dataset is a two-worker mocked schema.
- No insurer signature or credential issuance flow is implemented.
- No chain-level insurer authorization, revocation, or selective disclosure policy is implemented.
- No shared deployment or production environment is included.
- The insurer disclosure token is process-local state and is reset when the app restarts.

## Reviewer Verification Checklist

Run:

```bash
nvm use 22
node -v
yarn install
yarn contract:compile
yarn env:up
yarn test:attestation
```

Then run `yarn app:dev`, open `http://127.0.0.1:4173`, and verify:

- Contractor submission returns only public ledger result fields.
- Public verifier returns the same minimal public ledger fields by contract address.
- Insurer summary returns only aggregate pass/fail booleans plus contract address and sequence.
- Neither verifier nor insurer endpoints return worker A / worker B raw rows.

Stop the app with `Ctrl+C`, then run `yarn env:down`.
