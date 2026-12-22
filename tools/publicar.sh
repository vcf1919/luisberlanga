#!/usr/bin/env bash
# Publica lo que está en el último commit, sin assets/raw ni herramientas.
# Uso: CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... tools/publicar.sh [proyecto]
set -euo pipefail
cd "$(dirname "$0")/.."
proyecto="${1:-berlanga}"; salida="$(mktemp -d)"
git archive HEAD | tar -x -C "$salida"
rm -rf "$salida/tools" "$salida/README.md" "$salida/.gitignore"
npx --yes wrangler@4 pages project create "$proyecto" --production-branch=main || true
npx --yes wrangler@4 pages deploy "$salida" --project-name="$proyecto" --branch=main --commit-dirty=true
