# Architecture de Zéro Trace

| Partie | État | Dossier |
|---|---|---|
| Guide « Traces IA » et « Vieux comptes », en six langues | En ligne | `site/` |
| Tri des comptes à partir de courriels, en français | En ligne | `site/fr/tri.html` |
| Parcours « Données revendues » (Libroubli), en français | En ligne | `site/fr/courtiers/` |
| Envoi de demandes depuis un serveur | En préparation, rien n’est déployé | `server/` |

Nginx publie les fichiers de `site/` sans les transformer. Il n’y a ni base de données ni compte.

## Du registre au guide

1. Une fiche JSON par assistant, dans `site/registre/services/`, porte les étapes en six langues, le lien, la source et la date de vérification. [registre.js](../site/src/registre.js) définit les règles de validité, la liste des assistants et celle des langues.
2. `npm run prerendu` écrit ces étapes dans les six pages. On peut les lire sans JavaScript. Un test échoue si une page ne correspond plus au registre.
3. Dans le navigateur, [guide.js](../site/src/guide.js) charge les trois fiches et les textes de la langue, puis ajoute les cases et le bilan. Si une fiche ne se charge pas, les étapes de la page restent affichées.

Les coches restent en mémoire : rien n’est enregistré ni envoyé.

Le [tri des comptes](../site/fr/tri.html), en français, lit des fichiers .eml ou le fichier d’une boîte au format mbox dans le navigateur et repère les expéditeurs de courriels d’inscription. Il reconnaît une boîte à son contenu, car Thunderbird et Mail d’Apple ne donnent pas d’extension à ce fichier. La page dit où le trouver pour Gmail, Thunderbird, Mail d’Apple et Outlook. `npm run annuaire` copie dans [annuaire.js](../site/fr/annuaire.js) les contacts d’effacement d’Unlock My Data, sans les services d’aide aux victimes. Le contrôle mensuel de fraîcheur compare cette copie à l’annuaire publié. Un domaine reconnu reçoit un brouillon adressé ; les autres, un texte à copier.

Le [fichier autonome](../outils/apercu.rs) réunit les guides français et anglais, les fiches, la police et les images. Il renvoie vers le site pour les autres langues et pour les courtiers.

## Le parcours Données revendues

Le guide français ouvre une page distincte dans `site/fr/courtiers/`. Le serveur publie des fichiers statiques. Python intervient lors de la mise à jour du registre. La préparation des lettres ne nécessite ni serveur Python, ni compte, ni base de profils.

### Du registre à la lettre

1. L’[importateur](../outils/libroubli/importer.py) lit une sélection locale de fiches YAML et produit [registre.js](../site/fr/courtiers/registre.js). La [procédure de synchronisation](../outils/libroubli/README.md) décrit les contrôles.
2. [La page](../site/fr/courtiers/index.html) charge le style, le registre et [app.js](../site/fr/courtiers/app.js). Le choix d’une entreprise ne déclenche aucune requête. La politique de sécurité limite les scripts et styles à la même origine, interdit les connexions programmatiques et la soumission de formulaires. La page demande au navigateur de masquer le référent.
3. Le navigateur compose une lettre française modifiable. Le modèle est propre à Zéro Trace. Les liens externes et la messagerie restent des sorties explicites.
4. Chaque brouillon ou formulaire ouvert associe à l’identifiant du courtier une date en millisecondes, la référence de la demande et, plus tard, la réponse notée. Le suivi facultatif utilise la clé `zerotrace.libroubli.v1` de [localStorage](https://developer.mozilla.org/fr/docs/Web/API/Window/localStorage). Ce stockage est partagé par origine, sans isolation par chemin. Les onglets ouverts suivent les modifications par l’événement `storage`. Une entrée absente du registre reste dans le suivi, sous son identifiant. Le bilan du guide principal reste séparé.

### Qui envoie le courriel ?

Le lien « Ouvrir le brouillon » suit la [RFC 6068 (mailto)](https://www.rfc-editor.org/rfc/rfc6068#section-7), avec une seule entreprise en destinataire. Au-delà de 1 800 caractères, le lien garde l’objet et la lettre passe par le presse-papiers. Le navigateur confie le brouillon au gestionnaire configuré. Le module ne lit pas la boîte, ne vérifie pas la livraison et ne programme aucune relance.

Rise ne relaie aucun message de ce parcours en SMTP. Son adresse IP web ne devient donc pas l’adresse IP expéditrice de ces courriels. Le compte choisi par la personne et son fournisseur déterminent le domaine et les serveurs d’envoi. Une personne utilisant une adresse professionnelle engage ainsi la réputation de ce domaine. Les filtres peuvent aussi examiner le contenu ou les liens. Aucune garantie globale contre le classement en indésirables ne découle de cette architecture. Voir les [consignes de Gmail aux expéditeurs](https://support.google.com/a/answer/81126?hl=fr).

Une file présente les entreprises l’une après l’autre : celles de la liste pas encore contactées, celles qui n’ont ni répondu ni confirmé l’effacement sous un mois, une seule, ou une entreprise hors registre saisie par la personne. La lettre part en français vers la France, la Belgique, la Suisse et le Luxembourg, en anglais ailleurs. Hors de l’Espace économique européen, elle rappelle l’article 3.2 du RGPD. La personne envoie chaque message depuis son propre compte. Un relais ou un suivi distant demanderait de réexaminer les flux et la [notice de confidentialité](confidentialite.md).

## Le serveur en préparation

`server/` contient les règles du futur envoi de demandes : choix des services, code de confirmation, file d’envoi, suivi et statistiques. Les deux fonctions d’envoi de [mailer.js](../server/mailer.js) s’arrêtent avec « not implemented ». Le guide n’appelle aucun de ces fichiers. Les décisions à prendre figurent dans la [première version](conception/premiere-version.md).
