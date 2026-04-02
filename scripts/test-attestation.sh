#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

# shellcheck disable=SC1091
. "${SCRIPT_DIR}/load-node.sh"

bash "${SCRIPT_DIR}/contract-compile.sh"
bash "${SCRIPT_DIR}/require-local-stack.sh"

cd "${ROOT_DIR}"
NODE_OPTIONS='--experimental-vm-modules' yarn vitest run src/test/binderproof-attestation.test.ts
