#!/usr/bin/env bash
set -euo pipefail

TARGET="${1:-}"
if [[ -z "$TARGET" || ! -f "$TARGET" ]]; then
  exit 0
fi

case "$TARGET" in
  *.ts|*.tsx|*.js|*.mjs|*.json|*.css|*.md)
    if [[ -x "./node_modules/.bin/prettier" ]]; then
      ./node_modules/.bin/prettier --write --log-level warn "$TARGET"
    fi
    ;;
esac
