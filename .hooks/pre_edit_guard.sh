#!/usr/bin/env bash
set -euo pipefail

TARGET="${1:-}"
if [[ -z "$TARGET" ]]; then
  exit 0
fi

case "$TARGET" in
  .env|.env.local|*/.env|*/.env.local|pnpm-lock.yaml|*/pnpm-lock.yaml|.next/*|node_modules/*)
    echo "Blocked edit to protected/generated path: $TARGET" >&2
    exit 2
    ;;
esac
