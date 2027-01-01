# Publier le guide

Le site Digital Cleanup Day sert le guide à l'adresse `https://digital-cleanup-day.fr/zero-trace/`. Nginx lit les fichiers dans `/applis/zerotrace/current`, un lien vers `releases/<identifiant>`. La configuration Nginx se trouve dans le dépôt `digital-cleanup-day`.

Tout le monde peut ouvrir le guide. L’ancienne adresse `zerotrace.isit-europe.org` redirige vers lui. Le script de cette redirection se trouve aussi dans le dépôt `digital-cleanup-day` (`infra/redirection-zerotrace.sh`).

## Contrôler le parcours Libroubli

Avant la bascule, exécuter les [tests du module](../outils/libroubli/README.md) puis préparer une lettre avec des données fictives.

Nginx journalise les visites de `/zero-trace/` avec celles du site. Le script `infra/matomo-import-dcd.sh` du dépôt `digital-cleanup-day` les importe dans Matomo toutes les 15 minutes, et le serveur garde les journaux 15 jours au plus. Après un changement de journalisation, mettre à jour la [notice de confidentialité](confidentialite.md) et la page Protection des données du site.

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

La publication affiche le nom de la nouvelle version et celui de la précédente. La dernière commande doit répondre 200.

Le serveur exécute sa propre copie de `infra/publier.sh`. Après une modification de ce script, un administrateur la réinstalle :

```sh
scp infra/publier.sh ovh-rise:zerotrace-publier.sh
ssh -t ovh-rise 'sudo install -o root -g root -m 755 zerotrace-publier.sh /usr/local/sbin/zerotrace-publier'
```

Le script refuse un identifiant déjà publié, un lien symbolique, ou l’absence de la page d’entrée, d’une des six langues ou de la page Courtiers. Il garde la version active et la précédente.

## Vérifier la version servie

Depuis la même copie du dépôt, comparer tous les fichiers publics au commit livré.

```sh
git ls-files site | while read -r fichier; do
  curl -fsS "https://digital-cleanup-day.fr/zero-trace/${fichier#site/}" | cmp "$fichier" - || echo "Différent : $fichier"
done
```

La commande n’affiche rien si tout correspond. Ouvrir aussi [le parcours](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/) depuis le menu français et tester la recherche sans envoyer de message.

## Essais à faire par une personne

L'équipe essaie le guide en ligne, selon la liste de la [première version](conception/premiere-version.md) : procédures sur de vrais comptes, téléphone, lecteur d'écran. Pour chaque libellé différent à l'écran, corrigez la fiche du service, puis publiez une nouvelle version.

## Revenir à la version précédente

Le serveur garde la version précédente. Le retour demande le mot de passe d’un administrateur.

```sh
ssh ovh-rise 'ls /applis/zerotrace/releases'
ssh -t ovh-rise 'sudo ln -sfn /applis/zerotrace/releases/<identifiant> /applis/zerotrace/current'
```
