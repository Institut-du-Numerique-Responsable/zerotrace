<p align="center">
  <a href="https://institutnr.org"><img src="docs/images/logo-inr.webp" alt="Institut du Numérique Responsable" height="72"></a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://isit-europe.org"><img src="docs/images/logo-isit.png" alt="ISIT Europe" height="72"></a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://digital-cleanup-day.fr"><img src="docs/images/logo-dcd-tricolore.webp" alt="Digital Cleanup Day" height="72"></a>
</p>

# Zéro Trace

[English](README.md) · **Français**

**Réduisez les traces que vous laissez en ligne : chez vos assistants IA, sur vos réseaux sociaux et chez les courtiers en données.**

[![Licence EUPL 1.2](https://img.shields.io/badge/licence-EUPL%201.2-003399)](LICENSE)

Zéro Trace est un outil libre, gratuit et open source du [Digital Cleanup Day](https://digital-cleanup-day.fr). Guillaume Gallon a lancé cette initiative ; l'[Institut du Numérique Responsable](https://institutnr.org) (INR) et [ISIT Europe](https://isit-europe.org), le réseau européen des instituts du numérique responsable, la portent ensemble. L'outil complète [Boîte Nette](https://boitenette.institutnr.org/), qui allège la messagerie.

Le code, le registre des services et les textes sont publiés sous la licence publique de l'Union européenne (EUPL 1.2).

## État du projet

Le projet en est à la conception. Le dépôt contient la structure, les règles du registre et leurs tests ; le site lui-même n'existe pas encore.

| Étape | État |
|---|---|
| Conception | Rédigée, à valider : [docs/conception/2026-12-20-conception.md](docs/conception/2026-12-20-conception.md) |
| Registre des services | Format, règles de validation et 13 tests en place. Trois assistants IA décrits : ChatGPT, Claude, Mistral |
| Site | À faire |
| Mise en ligne | Prévue sur `isit-europe.org`, adresse exacte à décider |

## Organisation du dépôt

| Chemin | Contenu |
|---|---|
| `site/registre/services/` | Un fichier JSON par service : gestes de nettoyage, étapes en français et en anglais, source, date de vérification |
| `site/src/registre.js` | Les règles du registre : validation d'une fiche, liste des gestes à revérifier |
| `tests/` | Les tests, lancés par `npm test` (Node.js 20 ou plus, aucune dépendance) |
| `outils/fraicheur.js` | `npm run fraicheur` liste les gestes que personne n'a vérifiés depuis six mois |
| `docs/conception/` | La conception |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Ajouter un service ou corriger une marche à suivre |

## Ce que l'outil fera

Zéro Trace guide la personne, service par service. Il ne se connecte à aucun compte : il ouvre la bonne page de réglages et dit quoi y faire. La personne supprime elle-même, sous ses yeux.

| Parcours | Ce que la personne nettoie |
|---|---|
| Assistants IA | L'historique des conversations, la mémoire et les fichiers envoyés à ChatGPT, Claude et Mistral |
| Réseaux sociaux | Les anciennes publications, l'historique d'activité et les comptes abandonnés |
| Courtiers en données | Les fiches que des sites de revente tiennent sur elle, grâce à une bifurcation de [Libroubli](https://github.com/gridboy/libroubli) dotée d'une interface |

## Ce que l'outil ne promet pas

Le nom dit l'objectif, pas le résultat. Trois limites figurent dans l'outil lui-même.

- **Un effacement n'est pas immédiat.** OpenAI et Anthropic annoncent une suppression de leurs serveurs sous 30 jours, avec des exceptions légales.
- **Une suppression est définitive.** Ces services n'ont pas de corbeille. L'outil le rappelle avant chaque étape.
- **Le gain se compte en conversations et en publications, pas en mégaoctets.** Ces services n'affichent pas le poids de l'historique. L'enjeu principal est la vie privée.

## Principes repris de Boîte Nette

- Site statique en HTML, CSS et JavaScript natifs, sans dépendance ni étape de construction. Le registre est en JSON.
- Aucune donnée personnelle ne quitte le navigateur.
- Charte graphique du Digital Cleanup Day.
- Accessibilité RGAA, lisible à 320 px.
- Chaque marche à suivre porte sa source et sa date de vérification.

## Langues et portée internationale

Zéro Trace vise un public international. L'outil et sa documentation paraissent d'abord en anglais et en français. Les textes, les marches à suivre et les références juridiques vivent dans des fichiers séparés par langue et par pays : une nouvelle traduction ne demande aucun changement du code.

## Un projet libre, gratuit et open source

- **Libre et open source.** Chacun peut lire le code, l'utiliser, le modifier et le redistribuer.
- **Gratuit.** L'outil ne demande ni compte ni paiement, et n'affiche aucune publicité.
- **Licence européenne.** L'[EUPL 1.2](LICENSE) est la licence libre de la Commission européenne, valable en droit dans les 23 langues officielles de l'Union. Une version modifiée que vous diffusez reste sous cette licence ou sous une licence compatible.
- **Citation.** Si vous réutilisez Zéro Trace, citez le projet : le fichier [CITATION.cff](CITATION.cff) donne la référence.
- **Logos.** Les logos de l'Institut du Numérique Responsable, d'ISIT Europe et du Digital Cleanup Day (`docs/images/`) sont des marques. Pour un autre événement, remplacez-les par les vôtres.

## Qui porte le projet

Guillaume Gallon a lancé Zéro Trace en décembre 2026, dans la continuité de Boîte Nette et de [Libroubli](https://github.com/gridboy/libroubli). L'Institut du Numérique Responsable et ISIT Europe portent le projet pour le Digital Cleanup Day. L'outil sera hébergé sur `isit-europe.org`.

Les contributions sont bienvenues : un service à ajouter, une marche à suivre qui a changé, une traduction.
