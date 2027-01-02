<p align="center">
  <a href="https://digital-cleanup-day.fr/"><img src="site/images/logo-dcd-tricolore.webp" alt="Digital Cleanup Day" height="54"></a>
  <a href="https://www.worldcleanupday.fr/"><img src="site/images/logo-world-cleanup-day-france.webp" alt="World Cleanup Day France" height="54"></a>
  <a href="https://les-enovateurs.com/"><img src="site/images/logo-enovateurs.svg" alt="Les e-novateurs" height="54"></a>
  <a href="https://institutnr.org/"><img src="site/images/logo-inr.svg" alt="Institut du Numérique Responsable, France" height="54"></a>
  <a href="https://isit-be.org/"><img src="site/images/logo-isit-belgique.webp" alt="ISIT Belgium" height="54"></a>
  <a href="https://isit-ch.org/"><img src="site/images/logo-isit-suisse.webp" alt="ISIT Switzerland" height="54"></a>
</p>

# Zero Trace

**[Open Zero Trace](https://digital-cleanup-day.fr/zero-trace/en/)** · [Project website](https://institut-du-numerique-responsable.github.io/zerotrace/) · [Account finder in French](https://digital-cleanup-day.fr/zero-trace/fr/tri.html) · [Libroubli in French](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/)

**English** · [Français](README.fr.md)

Zero Trace helps you delete your traces in ChatGPT, Claude and Mistral, close old accounts and, in French, ask data brokers to erase your data. You decide what to keep and confirm any deletions on the provider’s website.

The [Institut du Numérique Responsable](https://institutnr.org/) and [ISIT Europe](https://isit-europe.org/) maintain this free, open source guide for [Digital Cleanup Day](https://digital-cleanup-day.fr/). It complements [Boîte Nette](https://boitenette.institutnr.org/), which helps you clean up your inbox.

[The Digital Cleanup Day guide](https://digital-cleanup-day.fr/zero-trace/en/) is available in English, French, German, Dutch, Spanish and Italian. You can also run the guide locally without a Zero Trace account. The data broker tool is in French only. The guide never sends erasure requests or connects to a mailbox. The account finder, in French only, reads the emails you choose on your own device. Reloading the page or switching languages clears checklist progress.

In French: [User guide](docs/guide.md) · [Architecture](docs/architecture.md) · [Publishing and SEO](docs/publication.md) · [Deployment](docs/deploiement.md) · [Contributing](CONTRIBUTING.md)

## Screenshots

These examples show the French interface with sample progress. Checking a step does not delete any data.

[![Choosing Claude and reviewing the suggested steps](presentation/images/assistants.png)](https://digital-cleanup-day.fr/zero-trace/en/#parcours)

| Close old accounts | Review your progress |
| --- | --- |
| [![Account search checklist with one step checked](presentation/images/comptes.png)](presentation/images/comptes.png) | [![Two completed steps and print options](presentation/images/bilan.png)](presentation/images/bilan.png) |

## Find old accounts

The [account finder](https://digital-cleanup-day.fr/zero-trace/fr/tri.html) is in French only and needs JavaScript. You choose your mailbox file or saved .eml messages. The page reads their headers in the browser, lists the services that wrote to you about a sign-up, and drafts a closure request for those you want to leave. It explains where to find the mailbox file for Gmail, Thunderbird, Apple Mail and Outlook.

For 113 services, the request goes to the erasure contact collected by [Unlock My Data](https://unlock-my-data.com) (CC BY 4.0). Nothing is sent to the server, and closing the page clears the list.

## Prepare an erasure request with Libroubli

The [data broker tool](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/) is available in French and requires JavaScript. It lists 40 brokers flagged as targeting the EU, wherever they are based. Each broker gets its own letter, in French or English depending on its country, with a reference: 32 by email, 8 through an online form. The letter asks whether they hold your data, where it came from and who received it, then requests erasure. You open the drafts one by one, log the replies, and send a reminder after a month without a reply or a confirmed erasure. You send everything yourself.

The tool prepares the letter in your browser. Optional tracking can persist across visits, separately from checklist progress. It stores broker IDs, dates and status in this browser. The host can see your IP address. Your email provider or the external form receives the information you share.

After starting the local server, open [the broker tool](http://127.0.0.1:8000/fr/courtiers/). The standalone HTML file does not include it.

Further reading in French: [User guide](docs/guide.md) · [Privacy](docs/confidentialite.md) · [Architecture and email](docs/architecture.md) · [Registry updates](outils/libroubli/README.md)

## Try the guide locally

Run this command from the repository root with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open the [language selector](http://127.0.0.1:8000/), the [English guide](http://127.0.0.1:8000/en/) or another language: [fr](http://127.0.0.1:8000/fr/), [de](http://127.0.0.1:8000/de/), [nl](http://127.0.0.1:8000/nl/), [es](http://127.0.0.1:8000/es/), [it](http://127.0.0.1:8000/it/). Check one step in each section and open “My progress”. You can do this without deleting anything. Press Ctrl + C to stop the server.

### Take the guide offline

Use Rust to build a single file containing the French and English guides, the instructions, font and images.

```sh
rustc --edition 2021 outils/apercu.rs -o apercu
./apercu > zero-trace.html
```

Open `zero-trace.html` in your browser. Provider websites and help pages still require a connection. Rebuild the file to pick up changes to the instructions.

## How it works

| To change… | Edit… |
|---|---|
| Page content and language links | `site/<language>/index.html` and `site/index.html` |
| Layout and printing | `site/guide.css` |
| Instructions for an assistant | `site/registre/services/` and `site/textes/` |
| Registry validation and review dates | `site/src/registre.js` |
| Assistant selection, checklists and progress | `site/src/guide.js` |
| The account finder | `site/fr/tri.html`, `tri.js` and `tri.css` |
| Erasure contacts for the account finder | `outils/annuaire.js`, then `npm run annuaire` |
| The data broker tool | `site/fr/courtiers/` and `outils/libroubli/` |

Run `npm run prerendu` whenever you edit the assistant registry. This puts the instructions in the six HTML pages for readers without JavaScript. Tracking your progress requires JavaScript.

The browser loads all three service files at once. Selecting an assistant makes no further request. Serve only `site/`. The proposed email service in `server/` uses the Unlock My Data SDK. It is not deployed, and the guide does not call it.

## Check a change

Use Node.js 22 for the tests and the registry review. Use Python 3.9 or later to check page metadata, the sitemap and the offline file you built above.

```sh
npm ci
npm test
npm run fraicheur
npm run annuaire -- --verifier
python3 outils/referencement.py zero-trace.html
```

The [Guide workflow](.github/workflows/guide.yml) also checks the Rust export, keyboard navigation, loading failures, the 40 broker entries, contrast, HTML and CSS. Each month, the [review-date workflow](.github/workflows/fraicheur.yml) flags instructions that need another look and any change to the Unlock My Data contacts. Manual checks on phones and with a screen reader are still needed. See the [test plan in French](docs/conception/premiere-version.md).

## Under discussion

The [initial design](docs/conception/2026-12-20-conception.md) also covers social networks and automated delivery scenarios that are not implemented. Issues [3](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/3) and [7](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/7) discuss choosing recipients and resuming interrupted deliveries.

## Licence and reuse

- Code, registry and texts: [EUPL 1.2](LICENSE). If you distribute a modified version, keep it under the EUPL 1.2 or a compatible licence.
- No account, no payment, no advertising.
- To cite the project, use [CITATION.cff](CITATION.cff).
- The Digital Cleanup Day, World Cleanup Day France, Les e-novateurs, INR, ISIT Belgium and ISIT Switzerland logos in `site/images/` are trademarks. Replace them if you reuse the tool for another event.

## Contributing

To add a service, update a procedure or add a language, see [CONTRIBUTING.md](CONTRIBUTING.md).

The Poppins font comes from the INR Digital Cleanup Day project. See the [font licence](site/fonts/Poppins-OFL.txt).
