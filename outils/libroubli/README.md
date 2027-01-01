# Maintenir le registre Libroubli

Le [module français](../../site/fr/courtiers/index.html) utilise 40 fiches issues de [Libroubli au commit 68e45b5](https://github.com/gridboy/libroubli/tree/68e45b5ae9ffba142a222c301701eb0b3d44d0bf). La sélection concerne les sociétés qui ciblent l’Union européenne. Le registre ne se synchronise pas automatiquement. Le modèle de lettre est maintenu dans [app.js](../../site/fr/courtiers/app.js).

## Actualiser la sélection

Travailler sur une branche dédiée. Depuis la racine de Zéro Trace, définir `LIBROUBLI` avec le chemin absolu d’une copie propre du dépôt source. Choisir et noter le commit à importer. Utiliser Python 3 avec PyYAML et jsonschema pour la validation.

```sh
git -C "$LIBROUBLI" status --short
git -C "$LIBROUBLI" rev-parse HEAD
(cd "$LIBROUBLI" && python3 registre/outils/valider.py registre/)
git diff --no-index -- outils/libroubli/amont/registre/courtiers "$LIBROUBLI/registre/courtiers"
```

Le dernier contrôle compare la sélection au registre complet. Un code de sortie 1 indique des différences attendues. Examiner aussi les retraits, changements de domaine et identifiants renommés.

1. Copier uniquement les YAML examinés dans `amont/registre/courtiers/`. Retirer les fiches obsolètes après vérification. Vérifier les adresses et formulaires sur les sources officielles. Un changement d’identifiant peut rendre une entrée de suivi inaccessible.
2. L’importateur exige `vise_ue: true`, exclut les états `blocked`, `dead` et `drifted`, et accepte les méthodes `email`, `formulaire` et `portail`. Il contrôle les URL HTTPS, la syntaxe des courriels et les doublons d’identifiants. Ces contrôles ne prouvent pas que le contact appartient au courtier.
3. Actualiser le commit cité ici et dans le pied de page HTML. Reporter les changements de licence, crédits et notices dans `amont/` et les fichiers publics `licence.txt` et `credits.txt`.
4. Régénérer le fichier depuis ce dossier. Ne pas modifier le JavaScript produit à la main.

```sh
cd outils/libroubli
python3 importer.py
git diff -- ../../site/fr/courtiers/registre.js
git status --short
```

Si le nombre de fiches évolue, vérifier la liste avant de modifier les attentes et messages de `test.cjs` et `verifier.py`, puis les deux README et cette page. Pour une nouvelle catégorie, vérifier le filtre dans le HTML.

## Tester avant publication

Depuis ce dossier, avec Node.js et Playwright pour Python équipé de Chromium, exécuter les commandes suivantes.

```sh
node test.cjs
python3 verifier.py
(cd ../.. && npm ci && npm test)
```

Le premier test simule le navigateur. Le second ouvre le fichier local sur écran étroit, contrôle les requêtes pendant la saisie, le suivi et sa suppression. En préversion HTTPS, vérifier aussi les liens, le stockage bloqué, la copie et le brouillon avec des données fictives. Fermer le brouillon sans envoyer.

## Livrer sur Rise

Suivre la [procédure du dépôt](../../docs/deploiement.md). Seul `site/` est public. Les scripts `integrer.py` et `livrer.sh` servent à ajouter le module à une ancienne copie qui en est dépourvue. Ils ne mettent pas à jour une version déjà intégrée.

[Architecture](../../docs/architecture.md) · [Confidentialité](../../docs/confidentialite.md)
