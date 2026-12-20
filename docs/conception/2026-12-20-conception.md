# Zéro Trace : conception

Date : 20 décembre 2026. Statut : proposition, à valider. La structure du dépôt et le registre sont en place ; le site attend la validation.

## Intention

Le Digital Cleanup Day invite chacun à nettoyer ses données. Boîte Nette couvre la messagerie. Trois autres dépôts de données personnelles restent sans outil : les assistants IA, les réseaux sociaux et les courtiers en données. Zéro Trace les réunit sous un seul nom, avec une adresse et une communication à lui.

## Public

Le grand public, sans compétence technique, sur ordinateur ou téléphone, pendant un atelier du Digital Cleanup Day ou seul chez soi.

## Objectifs

- La personne sait quoi supprimer et où cliquer, service par service.
- Elle supprime elle-même. L'outil ne détient aucun accès.
- Elle repart avec un bilan : ce qu'elle a nettoyé, ce qui reste à faire.

## Ce que le projet écarte

- Se connecter aux comptes de la personne. Aucun de ces services n'ouvre l'historique grand public à un outil tiers, et un outil connecté passerait par une vérification longue.
- Promettre un effacement total ou chiffrer un gain en CO₂.
- Scripts à coller dans la console du navigateur ou extensions qui cliquent à la place de la personne : fragiles, contraires aux conditions de plusieurs services, dangereux à faire copier au grand public.

## Les trois parcours

### 1. Assistants IA

Première version : ChatGPT, Claude et Mistral. Gemini et Copilot ensuite.

Pour chaque assistant, trois gestes : supprimer les conversations, vider la mémoire, retirer les fichiers envoyés. La suppression des conversations ne vide pas la mémoire ; les deux gestes restent distincts.

Relevé du 20 décembre 2026 :

| Assistant | Conversations | Mémoire | Vérification |
|---|---|---|---|
| ChatGPT | `https://chatgpt.com/settings/data-controls`, bouton « Tout supprimer » | `https://chatgpt.com/settings/personalization`, « Mémoire de ChatGPT », « Gérer » | Pages ouvertes sur un compte réel, libellés lus à l'écran. Aucun bouton cliqué |
| Claude | `https://claude.ai/recents`, « Select », « Select all », « Delete » | `https://claude.ai/settings/personalization`, « Reset memory » | Lu dans l'aide d'Anthropic, pas à l'écran. Libellés français à relever |
| Mistral | Une conversation à la fois, menu « Plus d'options » de chaque conversation. Aucune suppression groupée trouvée | `https://chat.mistral.ai/knowledge` (« Apprentissages »), « Delete all knowledge » | Page « Apprentissages » ouverte sur un compte réel. Le reste vient de l'aide de Mistral |

Délais annoncés par les éditeurs : OpenAI et Anthropic effacent de leurs serveurs sous 30 jours, sauf obligation légale ou contenu signalé. Mistral conserve une conversation jusqu'à sa suppression ou celle du compte.

Mistral a renommé son assistant « Vibe » ; l'adresse `chat.mistral.ai` reste en service.

### 2. Réseaux sociaux

Première version : Facebook, Instagram, X, LinkedIn, TikTok, Snapchat.

Pour chaque réseau, quatre gestes, du plus léger au plus radical : télécharger son archive, supprimer les anciennes publications, effacer l'historique d'activité et de recherche, fermer un compte abandonné.

Aucun lien n'est encore relevé. Plusieurs réseaux n'offrent pas de suppression groupée ; le parcours le dira et proposera alors la fermeture du compte ou un tri par ancienneté.

### 3. Courtiers en données, avec Libroubli

[Libroubli](https://github.com/gridboy/libroubli) rédige les demandes d'effacement (article 17 du RGPD, CCPA) pour 514 courtiers et les ouvre en brouillon dans la messagerie de la personne. Il fonctionne en ligne de commande, en Python, sous licence EUPL.

La ligne de commande écarte le grand public. Trois voies d'intégration :

| Voie | Ce qu'elle apporte | Ce qu'elle coûte |
|---|---|---|
| A. Zéro Trace présente Libroubli et renvoie vers son guide | Rien à développer | Le grand public reste devant un terminal |
| B. Zéro Trace porte dans le navigateur la rédaction des lettres : la personne saisit son nom et son adresse de contact, la page lit le registre et ouvre chaque lettre par un lien `mailto:` | Aucune installation, aucune donnée envoyée à un serveur, même registre que Libroubli | Réécrire en JavaScript le choix de la loi et les modèles de lettres. Le suivi des délais et des relances reste dans Libroubli, ou demande un stockage local dans le navigateur |
| C. Libroubli devient un service en ligne | Suivi complet | Un serveur qui détient des données personnelles : contraire au principe du projet |

Préconisation : la voie B, avec le registre de Libroubli pour seule source.

Décision du 20 décembre 2026 : Libroubli reste tel quel sous `gridboy/libroubli`. Zéro Trace en fera une bifurcation (fork), l'améliorera et lui donnera des interfaces. Le dépôt d'origine garde le registre, les modèles et la ligne de commande ; les améliorations utiles aux deux lui reviennent par demande de fusion.

Les courtiers joignables par formulaire seulement ne reçoivent pas de lettre : la page donne le lien du formulaire.

## Approches pour l'ensemble

| Approche | Pour | Contre |
|---|---|---|
| Un site, trois parcours, un registre commun | Une adresse à communiquer, une charte, un bilan d'ensemble | Un périmètre large dès le départ |
| Trois sites séparés | Chaque sujet a sa communication | Trois mises en ligne, trois maintenances, public dispersé |
| Tout ajouter à Boîte Nette | Aucun nouveau site | Le nom ne couvre plus le contenu |

Préconisation : un site, trois parcours, livrés l'un après l'autre. Ordre proposé : assistants IA, courtiers en données, réseaux sociaux.

## Le registre des services

Un fichier JSON par service dans `site/registre/services/`, sur le modèle du registre de Libroubli. Chaque geste porte son lien, ses étapes dans chaque langue, sa source et sa date de vérification.

```json
{
  "id": "chatgpt",
  "nom": "ChatGPT",
  "editeur": "OpenAI",
  "famille": "assistant-ia",
  "gestes": [
    {
      "id": "conversations",
      "lien": "https://chatgpt.com/settings/data-controls",
      "etapes": {
        "fr": ["Ouvrez « Gestion des données ».", "Cliquez sur « Tout supprimer », puis confirmez."],
        "en": ["Open \"Data controls\".", "Click \"Delete all\", then confirm."]
      },
      "definitif": true,
      "delaiEditeurJours": 30,
      "source": "https://help.openai.com/en/articles/8809935-deleting-and-archiving-chats-in-chatgpt",
      "verifieLe": "2026-12-20",
      "verifieSur": "ecran"
    }
  ]
}
```

Le JSON remplace le YAML envisagé d'abord : le navigateur et Node.js le lisent sans dépendance ni étape de construction.

Les tests refusent un geste sans source, sans date, sans l'une des deux langues ou avec un lien hors `https`. `npm run fraicheur` liste les gestes vérifiés depuis plus de six mois : les interfaces de ces services changent souvent. Ce contrôle reste hors des tests, pour qu'une date qui vieillit ne casse pas l'intégration continue.

## Le bilan

La personne coche les gestes accomplis et note, si elle le souhaite, un nombre de conversations ou de publications supprimées. Le bilan liste les gestes faits et ceux qui restent. Il ne donne ni poids ni CO₂ : ces services n'affichent pas la taille de l'historique.

## Langues et portée internationale

Décision du 20 décembre 2026 : l'outil vise un public international et paraît d'abord en anglais et en français.

- **Textes de l'interface.** Un fichier par langue (`textes/fr.js`, `textes/en.js`), comme dans Boîte Nette. L'interface ne contient aucun texte.
- **Marches à suivre.** Chaque geste du registre porte ses étapes dans chaque langue. Les libellés des boutons se relèvent dans la langue du service : « Tout supprimer » en français, « Delete all » en anglais.
- **Services par région.** Le registre note les pays où un service compte. Une personne voit d'abord les services de sa région.
- **Droit applicable.** Le parcours des courtiers en données reprend le choix de la loi de Libroubli : RGPD en Europe, CCPA en Californie. D'autres lois s'ajouteront par fichier.
- **Adresses.** Une adresse par langue (`/fr/`, `/en/`), pour le référencement et le partage. La page d'entrée choisit selon la langue du navigateur et laisse changer.
- **Porteurs.** Décision du 20 décembre 2026 : l'INR et ISIT Europe portent le projet ensemble, et l'outil sera en ligne sur `isit-europe.org`.
- **Nom.** « Zéro Trace » en français, « Zero Trace » en anglais.
- **Documentation du dépôt.** `README.md` en anglais, `README.fr.md` en français. La conception reste en français pour l'instant.

## Technique

Les choix de Boîte Nette, repris tels quels : site statique en HTML, CSS et JavaScript natifs, sans dépendance, tests avec `node --test`, Nginx sur le serveur Rise de l'INR, politique de sécurité de contenu stricte, mesure d'audience par les journaux du serveur importés dans Matomo.

## Points à décider

0. L'adresse exacte sur `isit-europe.org` : `zerotrace.isit-europe.org` ?

1. Le nom « Zéro Trace » promet plus que l'outil ne peut tenir. Sous-titre proposé : « Réduisez vos traces en ligne ».
2. Où placer la bifurcation de Libroubli : un dépôt à part dans l'organisation de l'INR, ou un dossier de Zéro Trace ?
3. Le serveur : le Rise de l'INR, ou l'hébergement actuel d'`isit-europe.org` ?
4. Voie d'intégration de Libroubli : B, comme préconisé ?
5. Ordre des parcours.
6. Disponibilité du nom « Zéro Trace » : aucune recherche de marque n'a été faite.

## Ce qui reste à vérifier

- Les libellés français de Claude, à l'écran.
- Chez Mistral : l'existence d'une suppression groupée des conversations, et l'emplacement des réglages de confidentialité.
- Tous les liens des réseaux sociaux.
- Sur téléphone : les applications n'ont pas les mêmes menus que le web.
- La longueur maximale d'un lien `mailto:` selon les messageries, pour la voie B.
