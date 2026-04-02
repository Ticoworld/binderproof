# BinderProof Acceptance Checks

## Phase 1 Repo Checks

- Pass if `README.md` names BinderProof, states the track, explains why Midnight is needed, separates implemented versus not implemented, documents WSL setup, and marks the contract address as pending deployment.
- Fail if the README claims underwriting, selective disclosure, or deployment is already implemented.

- Pass if `docs/PRODUCT.md`, `docs/ARCHITECTURE.md`, `docs/PHASES.md`, and `docs/ACCEPTANCE.md` exist and each contains the required Phase 1 content.
- Fail if any required doc is missing or padded with generic startup language instead of repo-specific guidance.

- Pass if `.nvmrc` contains exactly `22`.
- Fail if the repo asks contributors to use a different Node major version.

- Pass if `package.json` still exposes the starter-safe scripts `test`, `test:local`, `env:up`, `env:down`, and `validate`, and also adds environment verification support.
- Fail if starter scripts are removed without a safe replacement.

- Pass if `scripts/verify-env.sh` checks bash, Node `>=22`, `compact` on `PATH`, Docker availability, and that port `6300` proof-server expectations are documented.
- Fail if the verifier silently succeeds without checking those items.

- Pass if user-facing starter branding has been removed where safe.
- Fail if the repo still presents itself as a generic example project.

- Pass if no fake contract address appears anywhere in the repo-facing docs.
- Fail if any placeholder address is presented as real deployment output.

## Hackathon Build Checks

- Pass if a real BinderProof Compact contract exists and compiles locally.
- Fail if the contract remains a renamed starter example or does not compile.

- Pass if proof generation is demonstrated against the local proof server.
- Fail if proof behavior is asserted but not actually run.

- Pass if the contractor and public verifier flows read and write real contract state.
- Fail if either flow uses mocks, screenshots, or hard-coded success values as the proof of functionality.

- Pass if any insurer disclosure claim is backed by bounded, implemented behavior.
- Fail if selective disclosure is described without real enforcement.

- Pass if the final submission assets match what the repo can actually show.
- Fail if the demo script, screenshots, or deployment story overstate the implementation.
