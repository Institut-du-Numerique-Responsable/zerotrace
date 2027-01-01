<p align="center">
  <a href="https://digital-cleanup-day.fr/"><img src="site/images/logo-dcd-tricolore.webp" alt="Digital Cleanup Day" height="54"></a>
  <a href="https://www.worldcleanupday.fr/"><img src="site/images/logo-world-cleanup-day-france.webp" alt="World Cleanup Day France" height="54"></a>
  <a href="https://les-enovateurs.com/"><img src="site/images/logo-enovateurs.svg" alt="Les e-novateurs" height="54"></a>
  <a href="https://institutnr.org/"><img src="site/images/logo-inr.webp" alt="Institut du Numérique Responsable" height="54"></a>
  <a href="https://isit-be.org/"><img src="site/images/logo-isit-belgique.webp" alt="ISIT Belgique" height="54"></a>
  <a href="https://isit-ch.org/"><img src="site/images/logo-isit-suisse.webp" alt="ISIT Suisse" height="54"></a>
</p>

# Zéro Trace

[English](README.md) · **Français**

**Réduisez les traces que vous laissez en ligne : chez vos assistants IA, sur vos réseaux sociaux, chez les courtiers en données et dans vos comptes oubliés.**

[![Licence EUPL 1.2](https://img.shields.io/badge/licence-EUPL%201.2-003399)](LICENSE)

Zéro Trace est un outil libre et gratuit du [Digital Cleanup Day](https://digital-cleanup-day.fr), maintenu par l'[Institut du Numérique Responsable](https://institutnr.org) (INR) et [ISIT Europe](https://isit-europe.org). Il complète [Boîte Nette](https://boitenette.institutnr.org/), qui allège la messagerie.

## État du projet

Le guide couvre les conversations et la mémoire de ChatGPT, Claude et Mistral. Le parcours « Comptes oubliés » aide à retrouver les inscriptions et à vérifier les abonnements avant de fermer un compte. Chacun effectue ces démarches dans sa propre messagerie et sur les sites concernés. Le bilan imprimable reste en mémoire dans la page. Les envois de demandes depuis le serveur de l’INR restent désactivés.

### Essayer le guide

Depuis la racine du dépôt, lancez `python3 -m http.server 8000 --bind 127.0.0.1 --directory site`. Ouvrez [la version française](http://127.0.0.1:8000/fr/) ou [la version anglaise](http://127.0.0.1:8000/en/). Le site ne demande aucune installation npm.

[Plan de travail et essais avant publication](docs/conception/premiere-version.md)

| Étape | État |
|---|---|
| Conception | Rédigée, à valider ; direction du parcours « Comptes oubliés » acceptée dans l'[issue nº 3](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/3) : [docs/conception/2026-12-20-conception.md](docs/conception/2026-12-20-conception.md) |
| Registre des services | Format, règles de validation et tests en place. Trois assistants IA décrits : ChatGPT, Claude, Mistral |
| Site | Guide IA à tester en français et en anglais |
| Mise en ligne | Prévue à l'adresse `digital-cleanup-day.fr/zero-trace/` ([marche à suivre](docs/deploiement.md)) |

### Version autonome

Avec Rust, vous pouvez préparer un fichier à ouvrir par double-clic, sans serveur. Le guide inclut les images et les consignes dans les deux langues. Les liens vers les assistants et leur aide demandent une connexion.

```sh
rustc --edition 2021 outils/apercu.rs -o apercu
./apercu > zero-trace.html
```

## Organisation du dépôt

| Chemin | Contenu |
|---|---|
| `site/registre/services/` | Un fichier JSON par service : gestes de nettoyage, étapes en français et en anglais, source, date de vérification |
| `site/src/registre.js` | Les règles du registre : validation d'une fiche, liste des gestes à revérifier |
| `tests/` | Avec Node.js 22, lancez `npm ci` puis `npm test`. Le serveur utilise le SDK Unlock My Data. |
| `outils/fraicheur.js` | `npm run fraicheur` liste les gestes que personne n'a vérifiés depuis six mois |
| `docs/conception/` | La conception |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Ajouter un service ou corriger une marche à suivre |

## Ce que l'outil fera

Zéro Trace guide la personne, service par service. Il ne se connecte à aucun compte : il ouvre la bonne page de réglages et dit quoi y faire. La personne supprime elle-même.

Le parcours « Comptes oubliés » fonctionne autrement : la personne choisit les services, confirme son adresse e-mail, et Zéro Trace leur envoie ses demandes d'effacement. Les services lui répondent directement.

| Parcours | Ce que la personne nettoie |
|---|---|
| Assistants IA | L'historique des conversations, la mémoire et les fichiers envoyés à ChatGPT, Claude et Mistral |
| Réseaux sociaux | Les anciennes publications, l'historique d'activité et les comptes abandonnés |
| Courtiers en données | Les fiches que des sites de revente tiennent sur elle, grâce à une bifurcation de [Libroubli](https://github.com/gridboy/libroubli) dotée d'une interface |
| Comptes oubliés | Les comptes qu'elle n'utilise plus, par des demandes d'effacement envoyées aux contacts recensés par [Unlock My Data](https://unlock-my-data.com) |

## Limites

L'outil affiche ces limites :

- **Un effacement n'est pas immédiat.** OpenAI et Anthropic annoncent une suppression de leurs serveurs sous 30 jours, avec des exceptions légales.
- **Une suppression est définitive.** Ces services n'ont pas de corbeille. L'outil le rappelle avant chaque étape.
- **Le gain se compte en conversations et en publications, pas en mégaoctets.** Ces services n'affichent pas le poids de l'historique. L'enjeu principal est la vie privée.

## Principes repris de Boîte Nette

- Site statique en HTML, CSS et JavaScript natifs, sans dépendance ni étape de construction. Le registre est en JSON.
- Aucune donnée personnelle ne quitte le navigateur, sauf dans le parcours « Comptes oubliés ». Celui-ci demande un serveur, qui garde l'adresse e-mail et le suivi six mois après la dernière demande. La personne peut les effacer à tout moment. L'INR est le seul responsable du traitement.
- Charte graphique du Digital Cleanup Day.
- Accessibilité RGAA, lisible à 320 px.
- Chaque marche à suivre porte sa source et sa date de vérification.

## Langues

L'anglais et le français viennent d'abord. Les textes, les marches à suivre et les références juridiques occupent des fichiers séparés par langue et par pays : une nouvelle traduction ne demande aucune modification du code.

## Licence et réutilisation

- Code, registre et textes : [EUPL 1.2](LICENSE). Si vous diffusez une version modifiée, gardez-la sous EUPL 1.2 ou sous une licence compatible.
- Ni compte, ni paiement, ni publicité.
- Pour citer le projet, utilisez [CITATION.cff](CITATION.cff).
- Les logos du Digital Cleanup Day, de World Cleanup Day France, des e-novateurs, de l’INR et des ISIT belge et suisse sont des marques. Remplacez-les si vous réutilisez l'outil pour un autre événement.

## Contribuer

Pour ajouter un service, corriger une marche à suivre ou proposer une traduction, consultez [CONTRIBUTING.md](CONTRIBUTING.md).

La police Poppins provient du projet Digital Cleanup Day de l’INR. Voir sa [licence](site/fonts/Poppins-OFL.txt).
