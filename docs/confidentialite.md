# Confidentialité de Zéro Trace

Zéro Trace ne demande ni compte ni accès à ta messagerie et ne dépose aucun cookie.

## Les parcours Traces IA et Vieux comptes

Tes coches et ton bilan restent dans la page. Ils disparaissent quand tu la recharges ou changes de langue. Ton navigateur télécharge les fiches des trois assistants à l’ouverture : le serveur ne sait pas laquelle tu choisis. Les liens vers un assistant ou son aide ouvrent un site externe, qui voit ta connexion.

Le [tri des comptes](https://digital-cleanup-day.fr/zero-trace/fr/tri.html) lit dans ton navigateur les en-têtes des fichiers .eml ou du fichier de boîte que tu choisis : export de Gmail, boîte de Thunderbird ou de Mail d’Apple. Rien ne part vers le serveur et fermer la page efface le tri. Si tu demandes une fermeture, ta messagerie reçoit le brouillon et le service reçoit ta demande. Les contacts viennent d’[Unlock My Data](https://unlock-my-data.com), sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr).

## Le parcours Données revendues

Tu peux [préparer une demande](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/) sans compte Zéro Trace. Le service ne garantit pas l’anonymat. Voici ce qui se passe à chaque étape.

| Action | Qui peut voir quoi ? |
| --- | --- |
| Ouvrir la page | Le serveur reçoit une requête avec ton adresse IP et des informations sur ton navigateur. La page charge le registre complet. |
| Choisir des entreprises, rédiger | Le module traite le choix du courtier, ton nom, l’e-mail ou le téléphone à rechercher et le texte dans le navigateur. Il ne les envoie pas à Zéro Trace. |
| Ouvrir une source ou un formulaire | Tu contactes un site externe qui voit ta connexion. Le module ne préremplit pas son formulaire. |
| Copier une lettre | Le texte passe dans le presse-papiers. Son historique ou sa synchronisation peuvent en conserver une copie. |
| Ouvrir la messagerie | Le gestionnaire de courrier reçoit les destinataires, l’objet et le texte. Un brouillon peut être enregistré ou synchronisé avant tout envoi. |
| Envoyer | Chaque destinataire reçoit ton nom, l’adresse qui envoie et ce que tu as écrit, même s’il ne te connaissait pas. Il reçoit sa propre lettre et ne voit pas les autres. Sa propre politique de confidentialité s’applique. |

### Traces sur ton appareil

Sans sauvegarde, le suivi reste en mémoire. Si tu actives la conservation, le navigateur enregistre en clair l’identifiant du courtier, la référence de la demande, les dates d’envoi et de relance et la réponse notée. Pour une entreprise hors registre, il garde aussi le nom et l’adresse électronique de contact que tu as saisis. Ton nom, tes coordonnées et la lettre ne figurent pas dans cette sauvegarde.

Il n’y a pas d’expiration programmée. D’autres personnes utilisant ton profil de navigateur et les scripts de même origine peuvent lire ces données. La navigation privée, les réglages du navigateur ou la suppression des données du site peuvent faire disparaître le suivi. En cas d’erreur de stockage, vérifie le message affiché avant de quitter la page.

Pour retirer la sauvegarde, suis les [étapes du guide](guide.md). Si la suppression échoue, efface les données du site dans ton navigateur, en sachant que cela peut aussi affecter les autres services du même site. Les autres onglets qui conservaient le suivi se vident aussi.

## Traces sur le serveur

Le site Digital Cleanup Day héberge Zéro Trace. Son serveur note chaque page ou fichier demandé, avec ton adresse IP, la date et ton navigateur. Il ne reçoit ni tes coches, ni le courtier choisi, ni ta lettre.

Ces journaux servent à la mesure d’audience dans Matomo, sans cookie ni script, et à la sécurité. Le serveur les garde 15 jours au plus. La page [Protection des données](https://digital-cleanup-day.fr/confidentialite/) du site indique le responsable, le contact et les durées. Ton fournisseur d’accès et les autres intermédiaires réseau suivent leurs propres règles.

[Architecture](architecture.md) · [Contrôles de publication](deploiement.md)
