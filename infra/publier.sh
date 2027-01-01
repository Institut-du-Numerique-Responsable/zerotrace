#!/usr/bin/env bash
set -euo pipefail
# Publie une version de Zéro Trace sur le serveur. À lancer en root, par sudo.
# Copie ~/zerotrace-release dans releases/<identifiant>, puis bascule le lien « current ».
# L'identifiant vient de ~/zerotrace-release-id.
# Arguments facultatifs, pour les tests : dossier de l'opérateur, puis dossier de l'application.
depot=${1:-$(getent passwd "${SUDO_USER:?À lancer par sudo}" | cut -d: -f6)}
base=${2:-/applis/zerotrace}
source=$depot/zerotrace-release
id_fichier=$depot/zerotrace-release-id

refuser() { echo "$1" >&2; exit 2; }

[[ -d "$base" ]] || refuser "Dossier de l'application absent : $base"
[[ -f "$id_fichier" ]] || refuser "Identifiant de version absent : $id_fichier"
version=$(head -n 1 "$id_fichier")
[[ "$version" =~ ^[a-zA-Z0-9-]+$ ]] || refuser 'Identifiant de version invalide'
[[ -d "$source" && ! -L "$source" ]] || refuser "Fichiers absents : $source"
for page in index.html {fr,en,de,nl,es,it}/index.html fr/courtiers/index.html; do
  [[ -f "$source/$page" ]] || refuser "Page absente : $page"
done
# Un lien symbolique pourrait exposer un fichier du serveur.
[[ -z "$(find "$source" ! -type f ! -type d -print -quit)" ]] || refuser 'La version contient un lien ou un fichier spécial'
cible=$base/releases/$version
[[ ! -e "$cible" ]] || refuser "La version $version existe déjà"

# La version n'apparaît sous son nom qu'une fois complète : une copie interrompue ne bloque pas la suivante.
copie=$base/releases/.copie
rm -rf -- "$copie"
mkdir -p "$copie"
# Sans conservation du propriétaire : lancés par root, les fichiers appartiennent à root.
cp -R --no-preserve=ownership "$source/." "$copie/"
find "$copie" -type d -exec chmod 755 {} +
find "$copie" -type f -exec chmod 644 {} +
mv -T "$copie" "$cible"
precedente=$(readlink "$base/current" || true)
ln -sfn "$cible" "$base/current-suivant"
mv -Tf "$base/current-suivant" "$base/current"
rm -f "$id_fichier"
rm -rf -- "$source"

# Garder la version active et la précédente, pour revenir en arrière d'un pas.
for ancienne in "$base"/releases/*; do
  [[ "$ancienne" == "$cible" || "$ancienne" == "$precedente" ]] || rm -rf -- "$ancienne"
done
printf 'Version %s publiée ; précédente : %s\n' "$version" "${precedente:-aucune}"
