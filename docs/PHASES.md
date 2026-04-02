# BinderProof Phase Gates

## Phase 0: Setup

Goal:
- Establish a repeatable local environment for WSL, Node `22`, Compact, Docker, and the Midnight proof stack.

Deliverables:
- `.nvmrc` pinned to `22`.
- Documented local tooling expectations.
- A repeatable environment verification command.

Hard Fail Conditions:
- Node version is unspecified or inconsistent.
- Compact or Docker requirements are omitted.
- Proof-server port expectations are undocumented.

Pass Criteria:
- `yarn install` completes.
- `yarn env:verify` gives actionable results.
- Local service ports are documented.

## Phase 1: Repo Hardening

Goal:
- Rebrand and document the repo as BinderProof without breaking the starter scaffold.

Deliverables:
- BinderProof README.
- `docs/PRODUCT.md`
- `docs/ARCHITECTURE.md`
- `docs/PHASES.md`
- `docs/ACCEPTANCE.md`
- Branding cleanup in safe, user-facing files.

Hard Fail Conditions:
- Fake feature claims are introduced.
- Starter scripts are removed or broken.
- The repo is still presented as a generic example project.

Pass Criteria:
- The required docs exist and match actual repo scope.
- `.nvmrc` contains `22`.
- `package.json` preserves the starter scripts and adds environment verification support.
- Remaining starter references, if any, are limited to artifact-tied internals.

## Phase 2: Compact Data Schema And Attestation Circuit

Goal:
- Define the BinderProof data model and first real Compact circuit.

Deliverables:
- BinderProof Compact source file.
- Explicit private and public fields.
- Generated managed artifacts from that contract.

Hard Fail Conditions:
- The contract is only a renamed starter example.
- Public/private field rules are unclear.
- No generated artifacts are produced.

Pass Criteria:
- Compact compilation succeeds locally.
- The contract schema matches the documented product boundaries.
- The generated artifacts replace the starter contract wiring.

## Phase 3: Local Compile And Proof Flow

Goal:
- Prove the real BinderProof contract can compile and generate proofs locally.

Deliverables:
- Documented compile command.
- Proof-generation path using the local proof server.
- A local smoke test or script that exercises the contract flow.

Hard Fail Conditions:
- Proof generation is only described, not run.
- Output is hard-coded or mocked.
- The flow bypasses the proof server.

Pass Criteria:
- The contract compiles locally.
- The proof server is used on port `6300`.
- The end-to-end local proof flow completes with BinderProof artifacts.

## Phase 4: Public Verifier And Contractor Interaction

Goal:
- Enable a contractor action and a public verifier read against real contract state.

Deliverables:
- Contractor submission flow.
- Public verifier read flow.
- Minimal interface or scripted interaction for both roles.

Hard Fail Conditions:
- The verifier sees mocked values instead of contract state.
- Contractor actions do not update real state.
- The flow requires private data to be exposed publicly.

Pass Criteria:
- A contractor can submit the real BinderProof action locally.
- A verifier can confirm the public result from actual state.
- The public output stays within the documented public boundary.

## Phase 5: Insurer Disclosure Flow

Goal:
- Add the insurer-specific disclosure path without breaking the privacy model.

Deliverables:
- A bounded insurer review flow.
- Real disclosure rules tied to actual contract behavior.
- Documentation for what the insurer can and cannot learn.

Hard Fail Conditions:
- Disclosure is faked with plain JSON or unrestricted dumps.
- Insurer access bypasses the privacy boundary.
- The repo claims selective disclosure without implementing it.

Pass Criteria:
- The insurer receives only the intended information.
- The disclosure flow is demonstrable and bounded.
- The privacy claims remain honest.

## Phase 6: Submission Assets

Goal:
- Prepare the repo and evidence package for hackathon judging.

Deliverables:
- Demo script.
- Submission notes.
- Screenshots or video assets.
- Deployment details if a real deployment exists.

Hard Fail Conditions:
- Submission materials describe features the repo cannot show.
- A fake address or fake deployment story is included.
- The demo cannot be reproduced from the repo state.

Pass Criteria:
- The submission materials match the implemented behavior.
- Judges can trace each claim back to code or a real demo step.
- Any deployment metadata is real and current.
