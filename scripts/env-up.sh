#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${ROOT_DIR}"

if curl -fsS 'http://127.0.0.1:6300/version' >/dev/null 2>&1; then
  printf 'Proof server already reachable on 127.0.0.1:6300. Reusing it and starting node/indexer.\n'
  docker compose up -d --wait node indexer
else
  printf 'Starting the full local Midnight stack, including the proof server.\n'
  docker compose up -d --wait
fi

bash "${SCRIPT_DIR}/require-local-stack.sh"
