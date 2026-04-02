#!/usr/bin/env bash

set -euo pipefail

check_url() {
  local label="$1"
  local url="$2"

  if curl -fsS "${url}" >/dev/null; then
    printf '[pass] %s available at %s\n' "${label}" "${url}"
  else
    printf '[fail] %s is not reachable at %s\n' "${label}" "${url}" >&2
    exit 1
  fi
}

check_graphql() {
  local response

  response="$(
    curl -fsS \
      -H 'content-type: application/json' \
      --data '{"query":"query BinderProofHealth { __typename }"}' \
      http://127.0.0.1:8088/api/v4/graphql
  )"

  if grep -q '"__typename"' <<<"${response}"; then
    printf '[pass] indexer GraphQL available at http://127.0.0.1:8088/api/v4/graphql\n'
  else
    printf '[fail] indexer GraphQL did not return a usable response\n' >&2
    printf '%s\n' "${response}" >&2
    exit 1
  fi
}

if ! command -v curl >/dev/null 2>&1; then
  printf 'curl is required to verify the local proof stack.\n' >&2
  exit 1
fi

check_url 'proof server' 'http://127.0.0.1:6300/version'
check_url 'node health' 'http://127.0.0.1:9944/health'
check_graphql
