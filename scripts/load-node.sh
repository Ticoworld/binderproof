#!/usr/bin/env bash

set -euo pipefail

if command -v node >/dev/null 2>&1; then
  node_major="$(node -p "Number(process.versions.node.split('.')[0])" 2>/dev/null || printf '0')"
else
  node_major=0
fi

if (( node_major < 22 )); then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"

  if [[ -s "${NVM_DIR}/nvm.sh" ]]; then
    # shellcheck disable=SC1090
    . "${NVM_DIR}/nvm.sh"
    nvm use 22 >/dev/null
  fi
fi

if ! command -v node >/dev/null 2>&1; then
  printf 'Node is not available on PATH. Load Node 22 before running BinderProof scripts.\n' >&2
  exit 1
fi

node_major="$(node -p "Number(process.versions.node.split('.')[0])")"
if (( node_major < 22 )); then
  printf 'Node 22 or newer is required. Found %s.\n' "$(node -v)" >&2
  exit 1
fi
