#!/usr/bin/env bash
# Préparation seule. Ne bascule jamais current.
set -euo pipefail
cd "$(dirname "$0")"
node test.cjs
ssh_opts=(-o StrictHostKeyChecking=yes -o ClearAllForwardings=yes)
remote=$(ssh "${ssh_opts[@]}" ovh-rise 'set -eu; test "$(hostname -s)" = inr-one; test -f /applis/zerotrace/current/fr/index.html; umask 077; mktemp -d "$HOME/zerotrace-libroubli-XXXXXXXX"')
[[ "$remote" =~ ^/home/[a-zA-Z0-9_-]+/zerotrace-libroubli-[a-zA-Z0-9]{8}$ ]] || exit 1
scp "${ssh_opts[@]}" -r ../../site/fr/courtiers integrer.py ovh-rise:"$remote/"
ssh "${ssh_opts[@]}" ovh-rise "set -eu; cd '$remote'; cp -R /applis/zerotrace/current/. site; test -z \"\$(find site ! -type f ! -type d -print -quit)\"; python3 integrer.py site; test -s site/fr/courtiers/registre.js; echo 'Préversion privée prête dans $remote/site'"
