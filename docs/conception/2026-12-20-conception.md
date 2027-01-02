# Zéro Trace : conception

Date : 20 décembre 2026, complétée le 28 décembre 2026 (parcours « Comptes oubliés »). Ce document garde les choix de départ. Certains ont changé depuis.

**État au 2 janvier 2027**

| Parcours | État |
|---|---|
| Assistants IA | En ligne en six langues, pour ChatGPT, Claude et Mistral. Deux gestes sur trois : conversations et mémoire. La page donne le délai d’effacement annoncé par OpenAI et Anthropic. Les fichiers envoyés restent à traiter |
| Comptes oubliés | En ligne en six langues, sous forme de conseils. En français, un tri lit des courriels ou le fichier d’une boîte (Gmail, Thunderbird, Mail d’Apple) dans le navigateur et prépare une demande adressée pour les services connus d’Unlock My Data. L’envoi depuis un serveur n’est pas déployé |
| Courtiers en données | En ligne en français, selon la voie B. Libroubli compte 612 courtiers et en signale 40 comme visant l’Union européenne : la page écrit à ces 40, une lettre chacun, en français ou en anglais selon le pays |
| Réseaux sociaux | Pas commencé |

Le bilan liste les étapes cochées, sans nombre de conversations ni liste de ce qui reste. La page d’entrée propose les langues et ne choisit pas à la place du visiteur. Voir l’[architecture](../architecture.md) et le [plan d’essai](premiere-version.md).

## Intention

Le Digital Cleanup Day invite chacun à nettoyer ses données. Boîte Nette couvre la messagerie. Quatre autres dépôts de données personnelles restent sans outil : les assistants IA, les réseaux sociaux, les courtiers en données et les comptes oubliés. Zéro Trace les réunit sous un seul nom, avec une adresse et une communication à lui.

## Public

Le grand public, sans compétence technique, sur ordinateur ou téléphone, pendant un atelier du Digital Cleanup Day ou seul chez soi.

## Objectifs

- La personne sait quoi supprimer et où cliquer, service par service.
- Elle supprime elle-même, ou demande l'effacement au service. L'outil ne détient aucun accès à ses comptes.
- Elle repart avec un bilan : ce qu'elle a nettoyé, ce qui reste à faire.

## Ce que le projet écarte

- Se connecter aux comptes de la personne. Aucun de ces services n'ouvre l'historique grand public à un outil tiers, et un outil connecté passerait par une vérification longue.
- Promettre un effacement total ou chiffrer un gain en CO₂.
- Scripts à coller dans la console du navigateur ou extensions qui cliquent à la place de la personne : fragiles, contraires aux conditions de plusieurs services, dangereux à faire copier au grand public.

## Les quatre parcours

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
| C. Libroubli devient un service en ligne | Suivi complet | Un serveur qui détient des données personnelles |

Préconisation : la voie B, avec le registre de Libroubli pour seule source. L'envoi depuis un serveur est retenu pour les comptes oubliés (parcours 4) ; son extension aux courtiers reste à décider.

Décision du 20 décembre 2026 : Libroubli reste tel quel sous `gridboy/libroubli`. Zéro Trace en fera une bifurcation (fork), l'améliorera et lui donnera des interfaces. Le dépôt d'origine garde le registre, les modèles et la ligne de commande ; les améliorations utiles aux deux lui reviennent par demande de fusion.

Les courtiers joignables par formulaire seulement ne reçoivent pas de lettre : la page donne le lien du formulaire.

### 4. Comptes oubliés, avec Unlock My Data

Décision du 27 décembre 2026 ([issue nº 3](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/3)) : ce parcours s'ajoute aux trois premiers et envoie les demandes d'effacement depuis un serveur.

La personne a ouvert des comptes au fil des ans et ne s'en sert plus. Elle demande leur effacement à plusieurs services à la fois :

1. Elle choisit une formule. **L'essentiel** réunit les services qui détiennent le plus de données. **Par groupe** (achats, voyage, jeux…) propose le plus de services possible.
2. Les services sont cochés d'avance, sauf dans les groupes sensibles (voir ci-dessous). Elle décoche ceux qu'elle n'a jamais utilisés, ou dont elle ne veut pas supprimer les données.
3. Elle saisit son adresse e-mail et la confirme avec un code reçu par e-mail.
4. Le serveur envoie les demandes par vagues, avec un plafond par destinataire. Quand aucune adresse e-mail n'est connue pour un service, Zéro Trace affiche les étapes à suivre.
5. Elle retrouve son suivi avec un nouveau code : envoyée le, en attente, réponse reçue, relance à l'échéance.

Les services répondent directement à la personne, qui met à jour son suivi. Zéro Trace ne lit pas les réponses.

**Groupes sensibles**

- **Aide aux victimes** : ces services n'apparaissent pas dans ce parcours. Un effacement pourrait détruire des preuves, et le suivi par e-mail pourrait révéler leur usage à un proche.
- **Services publics, santé, banque et assurance** : rien n'est coché d'avance. La personne choisit chaque service elle-même.

**Répartition**

- **Unlock My Data** fournit les contacts et un SDK qui garde des signatures de fonctions stables quand ses données changent de forme. La source et la date de vérification de chaque contact seront ajoutées aux fiches.
- **Zéro Trace** porte l'interface, l'envoi, le suivi et les données personnelles. Il ne recopie pas les contacts : les ajouts, les corrections et les adresses en erreur repartent vers Unlock My Data.

Avec l'accord de la personne, Zéro Trace transmet à Unlock My Data des statistiques agrégées par service (délai médian, taux de réponse), sans donnée personnelle.

**Données personnelles**

- L'INR est le seul responsable du traitement.
- L'adresse e-mail et le suivi sont gardés six mois après la dernière demande, puis supprimés : trois mois, le délai maximal de réponse d'un service, et trois mois pour une relance. Cette durée peut encore être raccourcie.
- La personne peut tout effacer quand elle veut.
- Une adresse non confirmée est supprimée sous 24 heures.

**Envoi**

Les e-mails partent du serveur SMTP de l'INR, sur sa machine Rise, depuis un domaine de l'INR. L'INR configure SPF, DKIM et DMARC.

## Approches pour l'ensemble

| Approche | Pour | Contre |
|---|---|---|
| Un site, quatre parcours, un registre commun | Une adresse à communiquer, une charte, un bilan d'ensemble | Un périmètre large dès le départ |
| Quatre sites séparés | Chaque sujet a sa communication | Quatre mises en ligne, quatre maintenances, public dispersé |
| Tout ajouter à Boîte Nette | Aucun nouveau site | Le nom ne couvre plus le contenu |

Préconisation : un site, quatre parcours, livrés l'un après l'autre. Ordre proposé au départ : assistants IA, courtiers en données, réseaux sociaux. La place des comptes oubliés reste à décider, avec le Digital Cleanup Day de mars 2027 pour échéance.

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
- **Porteurs.** Décision du 20 décembre 2026 : l'INR et ISIT Europe portent le projet ensemble, et l'outil sera en ligne sur `isit-europe.org`. Mise à jour du 1er janvier 2027 : l'outil sera en ligne sur `digital-cleanup-day.fr/zero-trace/` ; `zerotrace.isit-europe.org` sert aux essais.
- **Nom.** « Zéro Trace » en français, « Zero Trace » en anglais.
- **Documentation du dépôt.** `README.md` en anglais, `README.fr.md` en français. La conception reste en français pour l'instant.

## Technique

Les choix de Boîte Nette, repris tels quels : site statique en HTML, CSS et JavaScript natifs, sans dépendance, tests avec `node --test`, Nginx sur le serveur Rise de l'INR, politique de sécurité de contenu stricte, mesure d'audience par les journaux du serveur importés dans Matomo.

Le parcours « Comptes oubliés » ajoute un service côté serveur pour les codes, l'envoi et le suivi. Les trois autres parcours restent statiques : aucune donnée personnelle n'y quitte le navigateur.

## Points à décider

0. Réglé le 1er janvier 2027 : l'adresse publique est `digital-cleanup-day.fr/zero-trace/`.

1. Le nom « Zéro Trace » promet plus que l'outil ne peut tenir. Sous-titre proposé : « Réduisez vos traces en ligne ».
2. Où placer la bifurcation de Libroubli : un dépôt à part dans l'organisation de l'INR, ou un dossier de Zéro Trace ?
3. Le serveur : le Rise de l'INR, ou l'hébergement actuel d'`isit-europe.org` ?
4. Voie d'intégration de Libroubli : B, comme préconisé, ou l'envoi depuis le serveur du parcours 4 ?
5. Ordre des parcours.
6. Disponibilité du nom « Zéro Trace » : aucune recherche de marque n'a été faite.
7. Comptes oubliés : le domaine d'envoi, le traitement des adresses en erreur et la date de la relance. Ces points se précisent au fil du développement.

## Réponses au 2 janvier 2027

Points à décider :

1. Sous-titre : la page d’accueil porte « Réduis tes traces en ligne ».
2. Bifurcation de Libroubli : un dossier de Zéro Trace, `outils/libroubli/amont/`.
3. Serveur : le Rise de l’INR, qui sert déjà le guide.
4. Libroubli : la voie B est en ligne. L’envoi des lettres aux courtiers depuis le serveur reste à décider.
5. Ordre suivi : assistants IA, comptes oubliés sous forme de conseils, courtiers. Les réseaux sociaux viennent ensuite.
6. Nom : personne n’a encore fait la recherche de marque.
7. Comptes oubliés : le code relance 30 jours après l’envoi, le délai normal du RGPD. Un refus définitif du relais sort la demande de la file. Le domaine d’envoi, un domaine de l’INR, reste à nommer. Le renvoi des adresses en erreur vers Unlock My Data reste à organiser.

Les quatre questions de la discussion nº 3 ont leur réponse dans la section « Comptes oubliés ».

Vérifications :

- Lien `mailto:` : les lettres aux courtiers tiennent sous 1 800 caractères une fois encodées, la limite que Libroubli applique sous Windows. Les tests le contrôlent pour les 32 adresses. Au-delà, la lettre passe par le presse-papiers.
- Sur téléphone : les parcours Courtiers et Tri passent dans Chromium à la taille d’un téléphone et dans Firefox. Safari et un vrai téléphone restent à essayer.

Écart connu : le tri des comptes publie une copie datée des contacts d’Unlock My Data, car une page ne peut pas lire l’annuaire en direct. Un contrôle mensuel signale tout changement. La règle « Zéro Trace ne recopie pas les contacts » vaut toujours pour le serveur.

## Ce qui reste à vérifier

- Les libellés français de Claude, à l'écran.
- Chez Mistral : l'existence d'une suppression groupée des conversations, et l'emplacement des réglages de confidentialité.
- Tous les liens des réseaux sociaux.
- Sur téléphone : les applications n'ont pas les mêmes menus que le web.
- La longueur maximale d'un lien `mailto:` selon les messageries, pour la voie B.
- Le nombre d'e-mails que le serveur SMTP de l'INR peut envoyer par heure et par jour.
