# Confidentialité de Zéro Trace

Zéro Trace ne demande ni compte ni accès à ta messagerie et ne dépose aucun cookie.

## Les parcours Traces IA et Vieux comptes

Tes coches et ton bilan restent dans la page. Ils disparaissent quand tu la recharges ou changes de langue. Ton navigateur télécharge les fiches des trois assistants à l’ouverture : le serveur ne sait pas laquelle tu choisis. Les liens vers un assistant ou son aide ouvrent un site externe, qui voit ta connexion.

## Le parcours Données revendues

Tu peux [préparer une demande](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/) sans compte Zéro Trace. Le service ne garantit pas l’anonymat. Voici ce qui se passe à chaque étape.

| Action | Qui peut voir quoi ? |
| --- | --- |
| Ouvrir la page | Le serveur reçoit une requête avec ton adresse IP et des informations sur ton navigateur. La page charge le registre complet. |
| Ouvrir un annuaire | L’annuaire reçoit ta connexion. PagesJaunes reçoit aussi ton nom et ta ville dans le lien, Yasni ton nom. |
| Choisir des entreprises, rédiger | Le module traite le choix du courtier, ton nom, ton adresse électronique et le texte dans le navigateur. Il ne les envoie pas à Zéro Trace. |
| Ouvrir une source ou un formulaire | Tu contactes un site externe qui voit ta connexion. Le module ne préremplit pas son formulaire. |
| Copier une lettre | Le texte passe dans le presse-papiers. Son historique ou sa synchronisation peuvent en conserver une copie. |
| Ouvrir la messagerie | Le gestionnaire de courrier reçoit les destinataires, l’objet et le texte. Un brouillon peut être enregistré ou synchronisé avant tout envoi. |
| Envoyer | Chaque destinataire reçoit ton nom et les adresses que tu as écrites, même s’il ne te connaissait pas. En copie cachée, il ne voit pas les autres. Sa propre politique de confidentialité s’applique. |

### Traces sur ton appareil

Sans sauvegarde, le suivi reste en mémoire. Si tu actives la conservation, le navigateur enregistre en clair l’identifiant du courtier, la date de confirmation de l’envoi et l’état de la demande. Le nom, l’adresse électronique et la lettre ne figurent pas dans cette sauvegarde.

Il n’y a pas d’expiration programmée. D’autres personnes utilisant ton profil de navigateur et les scripts de même origine peuvent lire ces données. La navigation privée, les réglages du navigateur ou la suppression des données du site peuvent faire disparaître le suivi. En cas d’erreur de stockage, vérifie le message affiché avant de quitter la page.

Pour retirer la sauvegarde, suis les [étapes du guide](guide.md). Si la suppression échoue, efface les données du site dans ton navigateur, en sachant que cela peut aussi affecter les autres services du même site. Les autres onglets qui conservaient le suivi se vident aussi.

## Traces sur le serveur

Le site Digital Cleanup Day héberge Zéro Trace. Son serveur note chaque page ou fichier demandé, avec ton adresse IP, la date et ton navigateur. Il ne reçoit ni tes coches, ni le courtier choisi, ni ta lettre.

Ces journaux servent à la mesure d’audience dans Matomo, sans cookie ni script, et à la sécurité. Le serveur les garde 15 jours au plus. La page [Protection des données](https://digital-cleanup-day.fr/confidentialite/) du site indique le responsable, le contact et les durées. Ton fournisseur d’accès et les autres intermédiaires réseau suivent leurs propres règles.

[Architecture](architecture.md) · [Contrôles de publication](deploiement.md)
