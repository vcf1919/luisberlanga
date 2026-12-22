#!/usr/bin/env bash
# Publica lo que está en el último commit, sin assets/raw ni herramientas.
# Uso: CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... tools/publicar.sh [proyecto]
set -euo pipefail
cd "$(dirname "$0")/.."
proyecto="${1:-berlanga}"; salida="$(mktemp -d)"
[ -f assets/fuentes/Switzer-Variable.woff2 ] || tools/fuente.sh
git archive HEAD -- . ":!tools" ":!README.md" ":!.gitignore" | tar -x -C "$salida"
cp assets/fuentes/Switzer-Variable.woff2 assets/fuentes/LICENCIA-switzer-FFL.txt "$salida/assets/fuentes/"
npx --yes wrangler@4 pages project create "$proyecto" --production-branch=main || true
npx --yes wrangler@4 pages deploy "$salida" --project-name="$proyecto" --branch=main --commit-dirty=true
