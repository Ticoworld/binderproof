#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

# shellcheck disable=SC1091
. "${SCRIPT_DIR}/load-node.sh"

bash "${SCRIPT_DIR}/contract-compile.sh" >&2
bash "${SCRIPT_DIR}/require-local-stack.sh" >&2

cd "${ROOT_DIR}"
demo_output="$(yarn --silent tsx ./scripts/demo-attestation.ts 2>&1)"
demo_status=$?

if (( demo_status != 0 )); then
  printf '%s\n' "${demo_output}" >&2
  exit "${demo_status}"
fi

demo_result="$(printf '%s\n' "${demo_output}" | grep -E '^\{.*\}$' | tail -n 1 || true)"
if [[ -z "${demo_result}" ]]; then
  printf 'BinderProof demo did not emit a machine-readable ledger result.\n' >&2
  printf '%s\n' "${demo_output}" >&2
  exit 1
fi

printf '%s\n' "${demo_result}"
