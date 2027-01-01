# Publier le guide

Le site Digital Cleanup Day sert le guide à l'adresse `https://digital-cleanup-day.fr/zero-trace/`. Nginx lit les fichiers dans `/applis/zerotrace/current`, un lien vers `releases/<identifiant>`. La configuration Nginx se trouve dans le dépôt `digital-cleanup-day`.

**Le guide publié est ouvert à tous.** Pour un essai protégé par mot de passe, utilisez `zerotrace.isit-europe.org`. Cet essai lit un autre dossier, `/applis/zerotrace/site`, que le script de publication ne touche pas.

## Publier une version

Depuis `main`, à jour et sans modification en cours :

```sh
npm ci && npm test
id="$(date +%Y%m%d)-$(git rev-parse --short HEAD)"
tmp="$(mktemp -d)"
git archive HEAD site | tar -x -C "$tmp"
rsync -az --delete "$tmp/site/" ovh-rise:zerotrace-release/
scp infra/publier.sh ovh-rise:scripts/zerotrace-publier.sh
ssh ovh-rise "echo $id > zerotrace-release-id"
ssh -t ovh-rise 'sudo /bin/bash ~/scripts/zerotrace-publier.sh'
curl -I https://digital-cleanup-day.fr/zero-trace/fr/
```

La dernière commande doit répondre 200 une fois la configuration Nginx du site en place.

Le script refuse un identifiant déjà publié, une page manquante ou un lien symbolique. Il garde la version active et la précédente.

## Après la première publication

L'équipe essaie le guide en ligne, selon la liste de la [première version](conception/premiere-version.md) : procédures sur de vrais comptes, téléphone, lecteur d'écran. Pour chaque libellé différent à l'écran, corrigez la fiche du service, puis publiez une nouvelle version.

## Revenir à la version précédente

```sh
ssh ovh-rise 'ls /applis/zerotrace/releases'
ssh -t ovh-rise 'sudo ln -sfn /applis/zerotrace/releases/<identifiant> /applis/zerotrace/current'
```
