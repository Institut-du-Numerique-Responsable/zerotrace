<p align="center">
  <a href="https://digital-cleanup-day.fr/"><img src="site/images/logo-dcd-tricolore.webp" alt="Digital Cleanup Day" height="54"></a>
  <a href="https://www.worldcleanupday.fr/"><img src="site/images/logo-world-cleanup-day-france.webp" alt="World Cleanup Day France" height="54"></a>
  <a href="https://les-enovateurs.com/"><img src="site/images/logo-enovateurs.svg" alt="Les e-novateurs" height="54"></a>
  <a href="https://institutnr.org/"><img src="site/images/logo-inr.webp" alt="Institut du Numérique Responsable, France" height="54"></a>
  <a href="https://isit-be.org/"><img src="site/images/logo-isit-belgique.webp" alt="ISIT Belgium" height="54"></a>
  <a href="https://isit-ch.org/"><img src="site/images/logo-isit-suisse.webp" alt="ISIT Switzerland" height="54"></a>
</p>

# Zero Trace

**English** · [Français](README.fr.md)

**Reduce the traces you leave online: with your AI assistants, on your social networks, with data brokers and in forgotten accounts.**

[![EUPL 1.2 licence](https://img.shields.io/badge/licence-EUPL%201.2-003399)](LICENSE)

Zero Trace is a free, open source tool for the [Digital Cleanup Day](https://digital-cleanup-day.fr), maintained by the [Institut du Numérique Responsable](https://institutnr.org) (INR) and [ISIT Europe](https://isit-europe.org). It complements [Boîte Nette](https://boitenette.institutnr.org/), which cleans up mailboxes.

## Project status

The guide covers conversations and memory in ChatGPT, Claude and Mistral. The forgotten accounts checklist helps visitors find sign-up emails and review subscriptions before closing an account. Visitors carry out these steps in their own inbox and on the providers’ websites. The printable summary stays in page memory. Email delivery from the INR server remains disabled.

### Try the guide

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory site`. Open the [English](http://127.0.0.1:8000/en/) or [French](http://127.0.0.1:8000/fr/) guide. The site needs no npm installation.

[Release plan and checks in French](docs/conception/premiere-version.md)

| Step | Status |
|---|---|
| Design | Written in French, awaiting approval; direction of the "Forgotten accounts" path agreed in [issue 3](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/3): [docs/conception/2026-12-20-conception.md](docs/conception/2026-12-20-conception.md) |
| Service registry | Format, validation rules and tests in place. Three AI assistants described: ChatGPT, Claude, Mistral |
| Website | AI guide ready to try in English and French |
| Release | Planned at `digital-cleanup-day.fr/zero-trace/` ([delivery steps, in French](docs/deploiement.md)) |

### Offline preview

Use Rust to build a single file you can open in your browser without a server. It includes both languages and all images. Links to the providers and their help pages still require a connection.

```sh
rustc --edition 2021 outils/apercu.rs -o apercu
./apercu > zero-trace.html
```

## Repository layout

| Path | Content |
|---|---|
| `site/registre/services/` | One JSON file per service: cleanup actions, steps in French and English, source, date checked |
| `site/src/registre.js` | Registry rules: validation of a service file, list of stale actions |
| `tests/` | With Node.js 22, run `npm ci` and then `npm test`. The server uses the Unlock My Data SDK. |
| `outils/fraicheur.js` | `npm run fraicheur` lists the actions nobody has checked for six months |
| `docs/conception/` | Design document, in French |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to add a service or fix a procedure |

## What the tool will do

Zero Trace guides you through one service at a time. It connects to none of your accounts: it opens the right settings page and tells you what to do there. You do the deletion yourself.

The "Forgotten accounts" path works differently: you choose the services, confirm your email address, and Zero Trace sends them your erasure requests. Services reply to you directly.

| Path | What you clean up |
|---|---|
| AI assistants | Conversation history, memory and files sent to ChatGPT, Claude and Mistral |
| Social networks | Old posts, activity history and abandoned accounts |
| Data brokers | The records that resale sites hold about you, through a fork of [Libroubli](https://github.com/gridboy/libroubli) with a user interface |
| Forgotten accounts | Accounts you no longer use, through erasure requests sent to the contacts listed by [Unlock My Data](https://unlock-my-data.com) |

## Limits

The tool shows you these limits:

- **Erasure takes time.** OpenAI and Anthropic state that they remove deleted conversations from their servers within 30 days, with legal exceptions.
- **Deletion is permanent.** These services have no recycle bin. The tool says so before each step.
- **The gain counts conversations and posts, not megabytes.** These services do not display the size of your history. Privacy is the main benefit.

## Principles taken from Boîte Nette

- Static site in plain HTML, CSS and JavaScript, with no dependency and no build step. The registry is plain JSON.
- No personal data leaves your browser, except in the "Forgotten accounts" path. That path needs a server, which keeps your email address and request tracking for six months after your last request. You can erase them at any time. The INR is the sole data controller.
- Digital Cleanup Day visual identity.
- Accessible (French RGAA standard), readable at 320 px.
- Every procedure carries its source and the date someone last checked it.

## Languages

English and French come first. Texts, procedures and legal references sit in separate files per language and per country, so a new translation needs no code change.

## Licence and reuse

- Code, registry and texts: [EUPL 1.2](LICENSE). If you distribute a modified version, keep it under the EUPL 1.2 or a compatible licence.
- No account, no payment, no advertising.
- To cite the project, use [CITATION.cff](CITATION.cff).
- The INR, ISIT Europe, Digital Cleanup Day and Les e-novateurs logos in `docs/images/` are trademarks. Replace them if you reuse the tool for another event.

## Contributing

To add a service, update a procedure or add a translation, see [CONTRIBUTING.md](CONTRIBUTING.md).

The Poppins font comes from the INR Digital Cleanup Day project. See the [font licence](site/fonts/Poppins-OFL.txt).
