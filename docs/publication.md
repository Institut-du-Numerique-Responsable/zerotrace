# Publier et vérifier Zéro Trace

Trois supports répondent à des besoins différents.

| Support | Contenu | Adresse ou fichier |
|---|---|---|
| Guide interactif | Les procédures en six langues, plus Libroubli en français | [Digital Cleanup Day](https://digital-cleanup-day.fr/zero-trace/) |
| Présentation du projet | Présentation du projet, exemples et téléchargement | [GitHub Pages](https://institut-du-numerique-responsable.github.io/zerotrace/), branche `gh-pages` |
| Guide autonome | Le français, l’anglais et les fiches des assistants, sans le module Libroubli | `zero-trace.html` |

Ne mettre aucun identifiant dans les fichiers livrés.

Pour les courtiers, suivre la [procédure de synchronisation et de test](../outils/libroubli/README.md). Le pré-rendu des assistants ne régénère pas le registre Libroubli.

## Vérifier les procédures

1. Lire la source de chaque geste. N’avancer la date de vérification qu’après relecture. Le champ `verifieSur` distingue les libellés vus à l’écran de ceux tirés de l’aide.
2. Après modification d’une fiche, lancer `npm run prerendu`. Relire les six pages modifiées. Les articles de `#guide` sont produits par `outils/prerendu.js`.
3. Lancer les [tests du projet](../README.fr.md#vérifier-une-modification). Le rapport de `npm run fraicheur` signale les procédures de plus de 150 jours ; GitHub le lance le 1er de chaque mois. S’il échoue, GitHub envoie un courriel à la dernière personne qui a modifié sa planification ; il peut suspendre ce contrôle après 60 jours sans activité sur le dépôt. Après 183 jours, la page avertit les visiteurs.
4. Suivre le [plan d’essai](conception/premiere-version.md) sans confirmer de suppression. Dans GitHub Actions, le contrôle Guide essaie les parcours au clavier, les pannes et les 40 fiches des courtiers, puis fournit les captures de démonstration. Après un changement d’interface, comparer ces images avec celles de `presentation/images/` et adapter les textes de remplacement.
5. Pour le serveur du Digital Cleanup Day, suivre la [procédure de déploiement et de retour arrière](deploiement.md).

## Contrôler le référencement

Les pages du guide ont une URL canonique, un titre, une description, des balises de partage et des données structurées. Les liens `hreflang` relient les six langues du guide au choix de langue (`x-default`). [Libroubli](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/) existe uniquement en français et reste en dehors de ce groupe.

À chaque ajout de page, inscrire son URL dans `site/sitemap.xml`. Depuis la racine, lancer `python3 outils/referencement.py` pour comparer le plan aux fichiers HTML publics. Le fichier `robots.txt` généré par [Digital Cleanup Day](https://github.com/Institut-du-Numerique-Responsable/digital-cleanup-day/blob/main/scripts/postbuild.ts) (dépôt privé) annonce les deux plans de site séparément. Vérifier ce point après livraison.

Après une mise en ligne, interroger les adresses publiques sans session ouverte.

```sh
base=https://digital-cleanup-day.fr/zero-trace
for page in / /fr/ /en/ /de/ /nl/ /es/ /it/ /fr/courtiers/ /sitemap.xml; do
  curl -fsS -D - -o /dev/null "$base$page"
done
curl -fsS https://digital-cleanup-day.fr/robots.txt
```

- Vérifier le statut 200, le type de contenu et l’absence de consigne `noindex` sur les pages publiques. Ouvrir les six langues avec JavaScript désactivé.
- Le fichier [robots.txt lu par les moteurs](https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt?hl=fr) se situe à la racine du domaine. Le fichier du sous-dossier `/zero-trace/` ne commande pas l’exploration du domaine. Celui de la racine autorise l’exploration et annonce le [plan du site](https://digital-cleanup-day.fr/zero-trace/sitemap.xml). Envoyer aussi ce plan dans Search Console.
- Dans la propriété Search Console du domaine, inspecter les six pages et comparer les adresses canoniques déclarées avec celles retenues. Après publication, suivre les pages indexées et les requêtes par langue. Les tests locaux ne permettent pas de mesurer un classement.

La présentation GitHub Pages a sa propre adresse et son propre contenu. Les ancres internes et le fichier autonome sont exclus des plans de site. Si l’organisation configure un domaine personnalisé, actualiser la page de présentation et son plan de site avant publication.

## Reproduire le site de présentation

Depuis la racine du dépôt, avec Rust et Bash, choisir un dossier neuf. Le script y rassemble la page, les captures, la police sous licence, les logos et le guide autonome.

```sh
sortie="$(mktemp -d)"
bash outils/presentation.sh "$sortie"
python3 -m http.server 8001 --bind 127.0.0.1 --directory "$sortie"
```

Ouvrir [la présentation locale](http://127.0.0.1:8001/). Vérifier que le téléchargement ouvre un guide utilisable sans réseau. Après chaque fusion dans `main`, le contrôle Guide place ce contenu à la racine de la branche `gh-pages` si ses vérifications passent. Ne pas modifier cette branche à la main. Dans les [réglages Pages](https://github.com/Institut-du-Numerique-Responsable/zerotrace/settings/pages), la source correspondante est « Deploy from a branch », puis `gh-pages` et `/(root)`.
