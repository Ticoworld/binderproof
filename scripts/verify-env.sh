#!/usr/bin/env bash

set -euo pipefail

failures=0

pass() {
  printf '[pass] %s\n' "$1"
}

fail() {
  printf '[fail] %s\n' "$1"
  failures=$((failures + 1))
}

if [[ -n "${BASH_VERSION:-}" ]]; then
  pass "bash shell detected: ${BASH_VERSION}"
else
  fail "run this verifier with bash"
fi

if command -v node >/dev/null 2>&1; then
  node_version="$(node -p "process.versions.node")"
  node_major="$(node -p "Number(process.versions.node.split('.')[0])")"
  if (( node_major >= 22 )); then
    pass "Node >= 22 detected: v${node_version}"
  else
    fail "Node 22 or newer is required, found v${node_version}"
  fi
else
  fail "node is not available on PATH"
fi

if command -v compact >/dev/null 2>&1; then
  pass "compact is available on PATH"
else
  fail "compact is not available on PATH"
fi

if command -v docker >/dev/null 2>&1; then
  docker_version="$(docker --version 2>/dev/null || true)"
  if [[ -n "${docker_version}" ]]; then
    pass "Docker available: ${docker_version}"
  else
    fail "docker exists on PATH but did not return a version"
  fi
else
  fail "docker is not available on PATH"
fi

if grep -RInqE '127\.0\.0\.1:6300|port `6300`|proof server' README.md docs compose.yml 2>/dev/null; then
  pass "proof-server expectation on port 6300 is documented"
else
  fail "proof-server expectation on port 6300 is not documented"
fi

if (( failures > 0 )); then
  printf '\nEnvironment verification failed with %d issue(s).\n' "${failures}"
  exit 1
fi

printf '\nEnvironment verification passed.\n'
