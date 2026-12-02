#!/usr/bin/env bash
set -euo pipefail
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if ! command -v node >/dev/null 2>&1; then
  echo "Error: node is required (>=20)." >&2
  exit 1
fi

if ! command -v pnpm >/dev/null 2>&1; then
  echo "Error: pnpm is required (npm i -g pnpm)." >&2
  exit 1
fi

if [[ ! -f ".env.local" && -f ".env.example" ]]; then
  cp .env.example .env.local
  echo "Created .env.local from .env.example (fill keys when ready)."
fi

pnpm install --prefer-offline
pnpm typecheck
pnpm lint
pnpm test

echo "init.sh completed cleanly."
