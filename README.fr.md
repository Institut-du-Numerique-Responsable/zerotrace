<p align="center">
  <a href="https://digital-cleanup-day.fr/"><img src="site/images/logo-dcd-tricolore.webp" alt="Digital Cleanup Day" height="54"></a>
  <a href="https://www.worldcleanupday.fr/"><img src="site/images/logo-world-cleanup-day-france.webp" alt="World Cleanup Day France" height="54"></a>
  <a href="https://les-enovateurs.com/"><img src="site/images/logo-enovateurs.svg" alt="Les e-novateurs" height="54"></a>
  <a href="https://institutnr.org/"><img src="site/images/logo-inr.svg" alt="Institut du Numérique Responsable" height="54"></a>
  <a href="https://isit-be.org/"><img src="site/images/logo-isit-belgique.webp" alt="ISIT Belgique" height="54"></a>
  <a href="https://isit-ch.org/"><img src="site/images/logo-isit-suisse.webp" alt="ISIT Suisse" height="54"></a>
</p>

# Zéro Trace

**[Ouvrir Zéro Trace](https://digital-cleanup-day.fr/zero-trace/fr/)** · [Site du projet](https://institut-du-numerique-responsable.github.io/zerotrace/) · [Repérer mes vieux comptes](https://digital-cleanup-day.fr/zero-trace/fr/tri.html) · [Accéder à Libroubli](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/)

[English](README.md) · **Français**

Zéro Trace aide à effacer ses traces dans ChatGPT, Claude et Mistral, à supprimer ses vieux comptes et, en français, à demander l’effacement de ses données revendues. Chacun choisit ce qu’il souhaite garder et confirme lui-même les suppressions chez le fournisseur.

L’[Institut du Numérique Responsable](https://institutnr.org/) et [ISIT Europe](https://isit-europe.org/) maintiennent ce guide libre et gratuit pour le [Digital Cleanup Day](https://digital-cleanup-day.fr/). Il complète [Boîte Nette](https://boitenette.institutnr.org/), consacré à la messagerie.

[Le guide du Digital Cleanup Day](https://digital-cleanup-day.fr/zero-trace/fr/) existe en français, anglais, allemand, néerlandais, espagnol et italien. Il fonctionne aussi sur votre ordinateur, sans compte Zéro Trace. Le parcours « Effacer mes données revendues » existe en français. Le guide n’envoie aucune demande d’effacement et ne se connecte à aucune messagerie. Le tri des comptes, en français, lit sur votre appareil les courriels que vous choisissez. Vos coches disparaissent au rechargement de la page ou au changement de langue.

[Utiliser le guide](docs/guide.md) · [Architecture](docs/architecture.md) · [Publication et référencement](docs/publication.md) · [Mise en ligne](docs/deploiement.md) · [Contribuer](CONTRIBUTING.md)

## Zéro Trace en images

Ces captures montrent une simulation. Cocher une étape ne supprime aucune donnée.

[![Choisir un assistant et vérifier les étapes proposées pour Claude](presentation/images/assistants.png)](https://digital-cleanup-day.fr/zero-trace/fr/#parcours)

| Supprimer ses vieux comptes | Consulter son bilan |
| --- | --- |
| [![Recherche de comptes avec une étape cochée](presentation/images/comptes.png)](presentation/images/comptes.png) | [![Bilan des deux actions cochées et options d’impression](presentation/images/bilan.png)](presentation/images/bilan.png) |

## Repérer ses vieux comptes

Le [tri des comptes](https://digital-cleanup-day.fr/zero-trace/fr/tri.html) est disponible en français avec JavaScript. Vous choisissez le fichier de votre boîte ou des courriels enregistrés au format .eml. La page lit leurs en-têtes dans le navigateur, liste les services qui vous ont écrit pour une inscription et prépare une demande de fermeture pour ceux que vous voulez quitter. Elle indique où trouver ce fichier pour Gmail, Thunderbird, Mail d’Apple et Outlook.

Pour 113 services, la demande s’adresse au contact d’effacement relevé par [Unlock My Data](https://unlock-my-data.com) (CC BY 4.0). Rien ne part vers le serveur et fermer la page efface le tri.

## Demander un effacement avec Libroubli

Le parcours [Effacer mes données revendues](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/) est disponible en français avec JavaScript. Les 40 fiches sélectionnées signalent des sociétés qui ciblent l’Union européenne, quel que soit leur siège. Une lettre leur demande si elles ont vos données, qui les a fournies et à qui elles les ont transmises, puis l’effacement. Chaque société reçoit sa lettre, en français ou en anglais selon son pays, avec une référence : 32 par e-mail, 8 par formulaire. Vous ouvrez les brouillons l’un après l’autre, notez les réponses et relancez après un mois sans réponse ou sans effacement confirmé.

La saisie reste dans le navigateur. Le suivi facultatif des demandes peut survivre au rechargement. Il est indépendant du bilan du guide. Pour tester en local, ouvrez [le module](http://127.0.0.1:8000/fr/courtiers/) après le démarrage du serveur. Le fichier autonome seul ne contient pas ce module.

[Mode d’emploi](docs/guide.md) · [Confidentialité](docs/confidentialite.md) · [Architecture et messagerie](docs/architecture.md) · [Actualiser le registre](outils/libroubli/README.md)

## Essayer le guide en local

Depuis la racine du dépôt, lancez le serveur local avec Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Ouvrez [l’accueil](http://127.0.0.1:8000/), [le guide français](http://127.0.0.1:8000/fr/) ou une autre langue : [en](http://127.0.0.1:8000/en/), [de](http://127.0.0.1:8000/de/), [nl](http://127.0.0.1:8000/nl/), [es](http://127.0.0.1:8000/es/), [it](http://127.0.0.1:8000/it/). Pour tester le bilan, cochez une étape dans chaque parcours, puis ouvrez « Mon bilan ». Vous pouvez faire cet essai sans supprimer de données. Arrêtez le serveur avec Ctrl + C.

### Emporter le guide hors ligne

Avec Rust, créez un fichier autonome qui contient le guide en français et en anglais, les fiches, la police et les images.

```sh
rustc --edition 2021 outils/apercu.rs -o apercu
./apercu > zero-trace.html
```

Ouvrez `zero-trace.html` dans le navigateur. Les sites des fournisseurs et leurs pages d’aide demandent une connexion. Pour prendre en compte une correction des fiches, recréez le fichier.

## Comment fonctionne le guide

| Pour modifier… | Ouvrez… |
|---|---|
| Les textes des parcours et les liens entre langues | `site/<langue>/index.html` et `site/index.html` |
| La présentation et l’impression | `site/guide.css` |
| Les consignes propres à un assistant | `site/registre/services/` et `site/textes/` |
| La validation des fiches et leur ancienneté | `site/src/registre.js` |
| Le choix de l’assistant, les coches et le bilan | `site/src/guide.js` |
| Le tri des comptes | `site/fr/tri.html`, `tri.js` et `tri.css` |
| Les contacts d’effacement du tri | `outils/annuaire.js`, puis `npm run annuaire` |
| Le parcours Données revendues | `site/fr/courtiers/` et `outils/libroubli/` |

Après chaque modification du registre des assistants, lancez `npm run prerendu`. Cette commande reporte les consignes dans les six pages HTML pour que chacun puisse les lire sans JavaScript. Le suivi des étapes nécessite JavaScript.

Le navigateur charge les trois fiches à l’ouverture. Choisir un assistant ne déclenche donc aucune requête supplémentaire. Seul le dossier `site/` est servi. Le code de `server/` utilise le SDK Unlock My Data pour un projet d’envoi de demandes. Il reste séparé du guide.

## Vérifier une modification

Avec Node.js 22, installez les dépendances des tests et vérifiez la date des consignes. Avec Python 3.9 ou plus récent, contrôlez les pages, le plan du site et le fichier autonome créé ci-dessus.

```sh
npm ci
npm test
npm run fraicheur
npm run annuaire -- --verifier
python3 outils/referencement.py zero-trace.html
```

Le [contrôle Guide](.github/workflows/guide.yml) vérifie aussi l’export Rust, les parcours au clavier, les pannes de chargement, les 40 fiches des courtiers, les contrastes et la validité du HTML et du CSS. Chaque mois, le [contrôle Fraîcheur](.github/workflows/fraicheur.yml) signale les consignes à revérifier et tout changement des contacts d’Unlock My Data. Il reste à essayer le guide avec un lecteur d’écran et sur téléphone. Voir le [plan d’essai](docs/conception/premiere-version.md).

## Pistes à l’étude

La [conception initiale](docs/conception/2026-12-20-conception.md) décrit aussi les réseaux sociaux et des scénarios d’envoi automatisé qui ne sont pas déployés. Les discussions [nº 3](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/3) et [nº 7](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/7) portent sur le choix des destinataires et la reprise des envois.

## Licence et réutilisation

- Code, registre et textes : [EUPL 1.2](LICENSE). Si vous diffusez une version modifiée, gardez-la sous EUPL 1.2 ou sous une licence compatible.
- Ni compte, ni paiement, ni publicité.
- Pour citer le projet, utilisez [CITATION.cff](CITATION.cff).
- Les logos du Digital Cleanup Day, de World Cleanup Day France, des e-novateurs, de l’INR et des ISIT belge et suisse sont des marques. Remplacez-les si vous réutilisez l'outil pour un autre événement.

## Contribuer

Pour ajouter un service, corriger une marche à suivre ou ajouter une langue, consultez [CONTRIBUTING.md](CONTRIBUTING.md).

La police Poppins provient du projet Digital Cleanup Day de l’INR. Voir sa [licence](site/fonts/Poppins-OFL.txt).
