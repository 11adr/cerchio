#!/usr/bin/env bash
# Salva una copia dell'app da pubblicare sotto /<nome>/, accanto all'ultima versione.
#
#   scripts/snapshot.sh v3 "Versione 3 · descrizione" [commit]
#
# Costruisce il commit indicato (di default HEAD) con base /<nome>/ in versions/<nome>.
# `npm run build` copia poi versions/ dentro dist/. Ricordati di aggiungere la copia
# a savedVersions in src/lib/base.ts e la riga in vercel.json.
set -euo pipefail
name=$1
label=$2
ref=${3:-HEAD}
root=$(git rev-parse --show-toplevel)
tmp=$(mktemp -d)
git -C "$root" worktree add --detach "$tmp" "$ref" >/dev/null
ln -s "$root/node_modules" "$tmp/node_modules"
(cd "$tmp" && BASE="/$name/" VITE_VERSION_LABEL="$label" npx vite build --outDir "$root/versions/$name" --emptyOutDir)
git -C "$root" worktree remove --force "$tmp"
echo "Copia salvata in versions/$name"
