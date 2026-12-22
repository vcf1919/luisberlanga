#!/usr/bin/env bash
# Publica en Cloudflare Pages lo que está en el último commit, sin assets/raw ni herramientas.
# Uso: CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... tools/publicar.sh [proyecto]
set -euo pipefail
cd "$(dirname "$0")/.."
proyecto="${1:-berlanga}"
salida="$(mktemp -d)"
api="https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID:?falta CLOUDFLARE_ACCOUNT_ID}/pages/projects"
aut="Authorization: Bearer ${CLOUDFLARE_API_TOKEN:?falta CLOUDFLARE_API_TOKEN}"

[ -f assets/fuentes/Switzer-Variable.woff2 ] || tools/fuente.sh
git archive HEAD -- . ":!tools" ":!README.md" ":!.gitignore" | tar -x -C "$salida"
cp assets/fuentes/Switzer-Variable.woff2 assets/fuentes/LICENCIA-switzer-FFL.txt "$salida/assets/fuentes/"

# El proyecto se crea por la API: "wrangler pages project create" ahora propone un Worker.
if ! curl -fsS -o /dev/null -H "$aut" "$api/$proyecto" 2>/dev/null; then
  curl -fsS -o /dev/null -X POST -H "$aut" -H "Content-Type: application/json" \
    --data "{\"name\":\"$proyecto\",\"production_branch\":\"main\"}" "$api"
fi

# Se lanza desde la carpeta de salida para que wrangler no toque el repositorio.
cd "$salida"
npx --yes wrangler@4 pages deploy . --project-name="$proyecto" --branch=main --commit-dirty=true
