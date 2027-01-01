# Contributing · Contribuer

**English** below · **Français** plus bas

## English

> **Two-factor authentication (2FA) required.** The INR requires it from all members and collaborators of its repositories, and recommends it to everyone who contributes. Turn it on for your GitHub account: [instructions](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication).

Zero Trace relies on a registry: one JSON file per service in `site/registre/services/`. Each file lists the cleanup actions the service offers, with the steps in the six languages of the guide: French, English, German, Dutch, Spanish and Italian.

To add a service or fix a procedure:

1. Copy an existing file, for example `site/registre/services/chatgpt.json`, and name it after the service `id`.
2. Fill in each action: the settings link, the steps in all six languages, whether the deletion is permanent, the publisher's help page (`source`) and the date you checked (`verifieLe`).
3. Set `verifieSur` to `ecran` if you read the labels on a real account, or `documentation` if you read them in the publisher's help pages.
4. When adding an assistant to the guide, add it to `ASSISTANTS` in `site/src/registre.js`. Add new action titles to every file in `site/textes/`.
5. Run `npm run prerendu` to copy the steps into the pages, then `npm test`. The tests reject an action with no source, no date or a missing language.
6. Open a pull request.

Quote button labels exactly as the service displays them in each language. If you could not check a language, keep the English label: the page tells readers so. Never click a delete button to check a label: read it.

`npm run fraicheur` lists the actions nobody has checked for five months. GitHub runs it every month.

### Improve or add a language

Address readers informally (`tu`, `du`, `tú`) in every language except Dutch, which uses `u` and Belgian usage, like the Digital Cleanup Day website.

To add a language, for example `pt`:

1. Add the code to `LANGUES` in `site/src/registre.js`. The tests then list most of what is missing.
2. Copy `site/en/index.html` to `site/pt/` and `site/textes/en.js` to `site/textes/pt.js`, then translate them. Add the steps to each file in `site/registre/services/`.
3. Add the language link to the menu of every page and to `site/index.html`, the `hreflang` tags, and the address to `site/sitemap.xml`.
4. Add the code to `tests/registre.test.js`, `outils/referencement.py`, `outils/apercu.rs` and `infra/publier.sh`. An administrator then reinstalls that last script on the server.
5. Run `npm run prerendu`, `npm test` and `python3 outils/referencement.py`.

### Use of AI

Did you use an AI tool to prepare an issue, a pull request or an analysis (audit, report, scan result)? State in the description:

- the tool and the model, with its version, for example "Claude Code, Claude Opus 5.6" or "Ollama, qwen3-coder 30B";
- its role: research, writing, code, translation or analysis;
- what you reviewed or tested yourself.

If you used no AI, write "none". You remain responsible for the content you submit. Name the tool in the description, and do not list it as an author or co-author of the commits.

## Français

> **Double authentification (2FA) obligatoire.** L'INR la demande à tous les membres et collaborateurs de ses dépôts, et la recommande à toute personne qui contribue. Activez-la sur votre compte GitHub : [mode d'emploi](https://docs.github.com/fr/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication).

Zéro Trace repose sur un registre : un fichier JSON par service dans `site/registre/services/`. Chaque fichier liste les gestes de nettoyage du service, avec les étapes dans les six langues du guide : français, anglais, allemand, néerlandais, espagnol et italien.

Pour ajouter un service ou corriger une marche à suivre :

1. Copiez un fichier existant, par exemple `site/registre/services/chatgpt.json`, et donnez-lui le nom de l'`id` du service.
2. Renseignez chaque geste : le lien vers les réglages, les étapes dans les six langues, le caractère définitif de la suppression, la page d'aide de l'éditeur (`source`) et la date de votre vérification (`verifieLe`).
3. Donnez à `verifieSur` la valeur `ecran` si vous avez lu les libellés sur un compte réel, `documentation` si vous les avez lus dans l'aide de l'éditeur.
4. Pour afficher un nouvel assistant, ajoutez-le à `ASSISTANTS` dans `site/src/registre.js`. Ajoutez les titres des nouveaux gestes à chaque fichier de `site/textes/`.
5. Lancez `npm run prerendu` pour recopier les étapes dans les pages, puis `npm test`. Les tests refusent un geste sans source, sans date ou sans l'une des six langues.
6. Ouvrez une demande de fusion.

Citez les libellés des boutons tels que le service les affiche dans chaque langue. Si vous n'avez pas pu vérifier une langue, gardez le libellé anglais : la page le signale. Ne cliquez jamais sur un bouton de suppression pour vérifier un libellé : lisez-le.

`npm run fraicheur` liste les gestes que personne n'a vérifiés depuis cinq mois. GitHub la lance chaque mois.

### Améliorer ou ajouter une langue

Le guide tutoie (`tu`, `du`, `tú`) dans toutes les langues sauf en néerlandais, qui emploie `u` et l'usage de Belgique, comme le site Digital Cleanup Day.

Pour ajouter une langue, par exemple `pt` :

1. Ajoutez le code à `LANGUES` dans `site/src/registre.js`. Les tests signalent alors l'essentiel de ce qui manque.
2. Copiez `site/en/index.html` dans `site/pt/` et `site/textes/en.js` vers `site/textes/pt.js`, puis traduisez-les. Ajoutez les étapes à chaque fiche de `site/registre/services/`.
3. Ajoutez le lien de la langue au menu de chaque page et à `site/index.html`, les balises `hreflang`, et l'adresse à `site/sitemap.xml`.
4. Ajoutez le code à `tests/registre.test.js`, `outils/referencement.py`, `outils/apercu.rs` et `infra/publier.sh`. Un administrateur réinstalle ensuite ce dernier script sur le serveur.
5. Lancez `npm run prerendu`, `npm test` et `python3 outils/referencement.py`.

### Usage de l'IA

Vous avez utilisé un outil d'IA pour préparer une issue, une pull request ou une analyse (audit, rapport, résultat de scan) ? Indiquez dans la description :

- l'outil et le modèle, avec sa version, par exemple « Claude Code, Claude Opus 5.6 » ou « Ollama, qwen3-coder 30B » ;
- son rôle : recherche, rédaction, code, traduction ou analyse ;
- ce que vous avez relu ou testé vous-même.

Sans IA, écrivez « aucune ». Vous restez responsable du contenu que vous proposez. Citez l'outil dans la description, sans l'ajouter comme auteur ou coauteur des commits.
