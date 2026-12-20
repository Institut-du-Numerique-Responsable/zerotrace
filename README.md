<p align="center">
  <a href="https://institutnr.org"><img src="docs/images/logo-inr.webp" alt="Institut du Numérique Responsable" height="72"></a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://isit-europe.org"><img src="docs/images/logo-isit.png" alt="ISIT Europe" height="72"></a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://digital-cleanup-day.fr"><img src="docs/images/logo-dcd-tricolore.webp" alt="Digital Cleanup Day" height="72"></a>
</p>

# Zero Trace

**English** · [Français](README.fr.md)

**Reduce the traces you leave online: with your AI assistants, on your social networks and with data brokers.**

[![EUPL 1.2 licence](https://img.shields.io/badge/licence-EUPL%201.2-003399)](LICENSE)

Zero Trace is a free and open source tool for the [Digital Cleanup Day](https://digital-cleanup-day.fr). Guillaume Gallon started this initiative; the [Institut du Numérique Responsable](https://institutnr.org) (INR, the French institute for sustainable IT) and [ISIT Europe](https://isit-europe.org), the European network of sustainable IT institutes, run it together. The tool complements [Boîte Nette](https://boitenette.institutnr.org/), which cleans up mailboxes.

The code, the service registry and the texts are published under the European Union Public Licence (EUPL 1.2).

## Project status

The project is at the design stage. The repository holds the structure, the registry rules and their tests; the website itself does not exist yet.

| Step | Status |
|---|---|
| Design | Written in French, awaiting approval: [docs/conception/2026-12-20-conception.md](docs/conception/2026-12-20-conception.md) |
| Service registry | Format, validation rules and 13 tests in place. Three AI assistants described: ChatGPT, Claude, Mistral |
| Website | To do |
| Release | Planned on `isit-europe.org`, exact address to decide |

## Repository layout

| Path | Content |
|---|---|
| `site/registre/services/` | One JSON file per service: cleanup actions, steps in French and English, source, date checked |
| `site/src/registre.js` | Registry rules: validation of a service file, list of stale actions |
| `tests/` | Tests, run with `npm test` (Node.js 20 or later, no dependency) |
| `outils/fraicheur.js` | `npm run fraicheur` lists the actions nobody has checked for six months |
| `docs/conception/` | Design document, in French |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to add a service or fix a procedure |

## What the tool will do

Zero Trace guides you through one service at a time. It connects to none of your accounts: it opens the right settings page and tells you what to do there. You delete things yourself, in front of your own eyes.

| Path | What you clean up |
|---|---|
| AI assistants | Conversation history, memory and files sent to ChatGPT, Claude and Mistral |
| Social networks | Old posts, activity history and abandoned accounts |
| Data brokers | The records that resale sites hold about you, through a fork of [Libroubli](https://github.com/gridboy/libroubli) with a user interface |

## What the tool does not promise

The name states the goal, and the result depends on each service. The tool itself displays three limits.

- **Erasure takes time.** OpenAI and Anthropic state that they remove deleted conversations from their servers within 30 days, with legal exceptions.
- **Deletion is permanent.** These services have no recycle bin. The tool says so before each step.
- **The gain counts conversations and posts, not megabytes.** These services do not display the size of your history. Privacy is the main benefit.

## Principles taken from Boîte Nette

- Static site in plain HTML, CSS and JavaScript, with no dependency and no build step. The registry is plain JSON.
- No personal data leaves your browser.
- Digital Cleanup Day visual identity.
- Accessible (French RGAA standard), readable at 320 px.
- Every procedure carries its source and the date someone last checked it.

## Languages and international reach

Zero Trace aims at an international audience. The tool and its documentation are published in English and French first. The texts, the procedures and the legal references live in separate files per language and per country, so that a new translation needs no change to the code.

## Free and open source

- **Open source.** Anyone can read the code, use it, change it and share it.
- **Free of charge.** The tool asks for no account and no payment, and shows no advertising.
- **European licence.** The [EUPL 1.2](LICENSE) is the European Commission's open source licence, legally valid in the 23 official languages of the Union. A modified version that you distribute stays under this licence or a compatible one.
- **Citation.** If you reuse Zero Trace, cite the project: [CITATION.cff](CITATION.cff) gives the reference.
- **Logos.** The logos of the Institut du Numérique Responsable, of ISIT Europe and of the Digital Cleanup Day (`docs/images/`) are trademarks. For another event, replace them with your own.

## Who runs the project

Guillaume Gallon started Zero Trace in December 2026, following Boîte Nette and [Libroubli](https://github.com/gridboy/libroubli). The Institut du Numérique Responsable and ISIT Europe run the project for the Digital Cleanup Day. The tool will be hosted on `isit-europe.org`.

Contributions are welcome: a service to add, a procedure that changed, a translation.
