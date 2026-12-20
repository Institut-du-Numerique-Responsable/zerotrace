# Zéro Trace

**Réduisez les traces que vous laissez en ligne : chez vos assistants IA, sur vos réseaux sociaux et chez les courtiers en données.**

Zéro Trace est un outil du [Digital Cleanup Day](https://digital-cleanup-day.fr), porté par l'[Institut du Numérique Responsable](https://institutnr.org). Il complète [Boîte Nette](https://boitenette.institutnr.org/), qui allège la messagerie.

## État du projet

Le projet en est à la conception. Aucun code n'existe encore.

| Étape | État |
|---|---|
| Conception | Rédigée, à valider : [docs/conception/2026-12-20-conception.md](docs/conception/2026-12-20-conception.md) |
| Registre des services | Trois assistants IA relevés dans la conception, fichiers à écrire |
| Site | À faire |
| Dépôt GitHub, nom de domaine, mise en ligne | À décider |

## Ce que l'outil fera

Zéro Trace guide la personne, service par service. Il ne se connecte à aucun compte : il ouvre la bonne page de réglages et dit quoi y faire. La personne supprime elle-même, sous ses yeux.

| Parcours | Ce que la personne nettoie |
|---|---|
| Assistants IA | L'historique des conversations, la mémoire et les fichiers envoyés à ChatGPT, Claude et Mistral |
| Réseaux sociaux | Les anciennes publications, l'historique d'activité et les comptes abandonnés |
| Courtiers en données | Les fiches que des sites de revente tiennent sur elle, grâce à [Libroubli](https://github.com/gridboy/libroubli) |

## Ce que l'outil ne promet pas

Le nom dit l'objectif, pas le résultat. Trois limites figurent dans l'outil lui-même.

- **Un effacement n'est pas immédiat.** OpenAI et Anthropic annoncent une suppression de leurs serveurs sous 30 jours, avec des exceptions légales.
- **Une suppression est définitive.** Ces services n'ont pas de corbeille. L'outil le rappelle avant chaque étape.
- **Le gain se compte en conversations et en publications, pas en mégaoctets.** Ces services n'affichent pas le poids de l'historique. L'enjeu principal est la vie privée.

## Principes repris de Boîte Nette

- Site statique en HTML, CSS et JavaScript natifs, sans dépendance ni étape de construction.
- Aucune donnée personnelle ne quitte le navigateur.
- Charte graphique du Digital Cleanup Day.
- Accessibilité RGAA, lisible à 320 px.
- Chaque marche à suivre porte sa source et sa date de vérification.

## Licence

[EUPL 1.2](LICENSE). Vous pouvez réutiliser, modifier et redistribuer ce projet en citant l'Institut du Numérique Responsable.
