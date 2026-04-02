#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cleanup() {
  bash "${SCRIPT_DIR}/env-down.sh"
}

trap cleanup EXIT

bash "${SCRIPT_DIR}/env-up.sh"
bash "${SCRIPT_DIR}/demo-attestation.sh" >/dev/null
bash "${SCRIPT_DIR}/test-attestation.sh"
