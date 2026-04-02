#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
SOURCE_FILE="${ROOT_DIR}/contracts/binderproof.compact"
OUTPUT_DIR="${ROOT_DIR}/contracts/managed/binderproof"

# shellcheck disable=SC1091
. "${SCRIPT_DIR}/load-node.sh"

if ! command -v compact >/dev/null 2>&1; then
  printf 'compact is not available on PATH. Run `yarn env:verify` and install the Compact toolchain first.\n' >&2
  exit 1
fi

if [[ ! -f "${SOURCE_FILE}" ]]; then
  printf 'BinderProof Compact source was not found at %s.\n' "${SOURCE_FILE}" >&2
  exit 1
fi

case "${OUTPUT_DIR}" in
  "${ROOT_DIR}/contracts/managed/binderproof") ;;
  *)
    printf 'Refusing to compile into unexpected output path: %s\n' "${OUTPUT_DIR}" >&2
    exit 1
    ;;
esac

rm -rf "${OUTPUT_DIR}"
mkdir -p "${ROOT_DIR}/contracts/managed"

cd "${ROOT_DIR}/contracts"
compact compile binderproof.compact managed/binderproof
