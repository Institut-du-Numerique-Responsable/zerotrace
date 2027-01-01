# Publier le guide

Le site Digital Cleanup Day sert le guide à l'adresse `https://digital-cleanup-day.fr/zero-trace/`. Nginx lit les fichiers dans `/applis/zerotrace/current`, un lien vers `releases/<identifiant>`. La configuration Nginx se trouve dans le dépôt `digital-cleanup-day`.

**Le guide publié est ouvert à tous.**

## Contrôler le parcours Libroubli

Avant la bascule, exécuter les [tests du module](../outils/libroubli/README.md) et contrôler la configuration effective de Nginx pour `/zero-trace/fr/courtiers/`, ses ressources, ses redirections et la page d’entrée du guide. Pour désactiver la journalisation des accès, vérifier la portée de `access_log off` et les règles héritées. Examiner séparément les erreurs, le proxy, Matomo, les rotations et les sauvegardes. Vérifier avec une visite de test sans données personnelles. Consigner le résultat et les durées constatées avant toute déclaration sur les traces réseau.

## Publier une version

Depuis `main`, à jour et sans modification en cours :

```sh
npm ci && npm test
id="$(date +%Y%m%d)-$(git rev-parse --short HEAD)"
tmp="$(mktemp -d)"
git archive HEAD site | tar -x -C "$tmp"
rsync -az --delete "$tmp/site/" ovh-rise:zerotrace-release/
ssh ovh-rise "echo $id > zerotrace-release-id && sudo -n /usr/local/sbin/zerotrace-publier"
curl -I https://digital-cleanup-day.fr/zero-trace/fr/
```

La dernière commande doit répondre 200 une fois la configuration Nginx du site en place.

Le serveur exécute sa propre copie de `infra/publier.sh`. Après une modification de ce script, un administrateur la réinstalle :

```sh
scp infra/publier.sh ovh-rise:zerotrace-publier.sh
ssh -t ovh-rise 'sudo install -o root -g root -m 755 zerotrace-publier.sh /usr/local/sbin/zerotrace-publier'
```

Le script refuse un identifiant déjà publié, une page manquante ou un lien symbolique. Il garde la version active et la précédente.

## Vérifier la version servie

Depuis la même copie du dépôt, comparer les fichiers publics au commit livré.

```sh
set -o pipefail
for fichier in fr/index.html fr/courtiers/{index.html,app.js,registre.js,style.css}; do
  curl -fsS "https://digital-cleanup-day.fr/zero-trace/$fichier" | cmp "site/$fichier" - || break
done
```

Dans Bash, une comparaison réussie reste silencieuse. Ouvrir aussi [le parcours](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/) depuis le menu français et tester la recherche sans envoyer de message.

## Après la première publication

L'équipe essaie le guide en ligne, selon la liste de la [première version](conception/premiere-version.md) : procédures sur de vrais comptes, téléphone, lecteur d'écran. Pour chaque libellé différent à l'écran, corrigez la fiche du service, puis publiez une nouvelle version.

## Revenir à la version précédente

```sh
ssh ovh-rise 'ls /applis/zerotrace/releases'
ssh -t ovh-rise 'sudo ln -sfn /applis/zerotrace/releases/<identifiant> /applis/zerotrace/current'
```
