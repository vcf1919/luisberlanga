#!/usr/bin/env bash
# Descarga Switzer (variable, woff2) de Fontshare, su fuente oficial, en assets/fuentes/.
# La licencia permite alojarla en la propia web, pero no redistribuirla en un repositorio público.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp="$(mktemp -d)"
curl -fsSL -o "$tmp/switzer.zip" https://api.fontshare.com/v2/fonts/download/switzer
python3 -I - "$tmp/switzer.zip" assets/fuentes <<'PY'
import sys, zipfile, pathlib
z, dest = zipfile.ZipFile(sys.argv[1]), pathlib.Path(sys.argv[2])
for n in z.namelist():
    if n.endswith("WEB/fonts/Switzer-Variable.woff2"): (dest / "Switzer-Variable.woff2").write_bytes(z.read(n))
    if n.endswith("License/FFL.txt"): (dest / "LICENCIA-switzer-FFL.txt").write_bytes(z.read(n))
PY
echo "Switzer lista en assets/fuentes/"
