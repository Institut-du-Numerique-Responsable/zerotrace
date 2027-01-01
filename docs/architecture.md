# Architecture du parcours Libroubli

Le guide français ouvre une page distincte dans `site/fr/courtiers/`. Le serveur publie des fichiers statiques. Python intervient lors de la mise à jour du registre. La préparation des lettres ne nécessite ni serveur Python, ni compte, ni base de profils.

## Du registre à la lettre

1. L’[importateur](../outils/libroubli/importer.py) lit une sélection locale de fiches YAML et produit [registre.js](../site/fr/courtiers/registre.js). La [procédure de synchronisation](../outils/libroubli/README.md) décrit les contrôles.
2. [La page](../site/fr/courtiers/index.html) charge le style, le registre et [app.js](../site/fr/courtiers/app.js). Les filtres et la sélection ne déclenchent aucune requête par courtier. La politique de sécurité limite les scripts et styles à la même origine, interdit les connexions programmatiques et la soumission de formulaires. La page demande au navigateur de masquer le référent.
3. Le navigateur compose une lettre française modifiable. Le modèle est propre à Zéro Trace. Les liens externes et la messagerie restent des sorties explicites.
4. La confirmation manuelle associe à chaque identifiant de courtier une date en millisecondes et un booléen d’effacement. Le suivi facultatif utilise la clé `zerotrace.libroubli.v1` de [localStorage](https://developer.mozilla.org/fr/docs/Web/API/Window/localStorage). Ce stockage est partagé par origine, sans isolation par chemin. Le bilan du guide principal reste séparé.

## Qui envoie le courriel ?

Le bouton construit un lien [mailto selon la RFC 6068](https://www.rfc-editor.org/rfc/rfc6068#section-7). Au-delà de 1 800 caractères dans le lien encodé, il propose la copie manuelle. Le navigateur confie le brouillon au gestionnaire configuré. Le module ne lit pas la boîte, ne vérifie pas la livraison et ne programme aucune relance.

Rise ne relaie aucun message de ce parcours en SMTP. Son adresse IP web ne devient donc pas l’adresse IP expéditrice de ces courriels. Le compte choisi par la personne et son fournisseur déterminent le domaine et les serveurs d’envoi. Une personne utilisant une adresse professionnelle engage ainsi la réputation de ce domaine. Les filtres peuvent aussi examiner le contenu ou les liens. Aucune garantie globale contre le classement en indésirables ne découle de cette architecture. Voir les [consignes de Gmail aux expéditeurs](https://support.google.com/a/answer/81126?hl=fr).

Conserver un seul destinataire par action. Toute introduction d’un relais, d’envois groupés ou de suivi distant nécessite de réexaminer les flux et la [notice de confidentialité](confidentialite.md).
