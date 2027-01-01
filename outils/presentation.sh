#!/usr/bin/env bash
# Assemble le contenu de la branche gh-pages dans un dossier vide.
set -euo pipefail
destination=${1:?Indiquer un dossier de sortie vide}
mkdir -p -- "$destination"
destination=$(cd -- "$destination" && pwd)
if [[ -n $(find "$destination" -mindepth 1 -print -quit) ]]; then
  echo "Le dossier de sortie doit être vide." >&2
  exit 1
fi
cd "$(dirname "$0")/.."
temporaire=$(mktemp -d)
trap 'rm -rf -- "$temporaire"' EXIT
rustc --edition 2021 outils/apercu.rs -o "$temporaire/apercu"
"$temporaire/apercu" > "$destination/zero-trace.html"
cp -R presentation/. "$destination/"
cp -R site/fonts "$destination/"
cp site/images/logo-* "$destination/images/"
cp LICENSE "$destination/LICENSE.txt"
printf '%s\n' 'Publication statique de Zéro Trace' > "$destination/.nojekyll"
