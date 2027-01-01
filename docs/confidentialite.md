# Confidentialité du parcours Courtiers en données

Tu peux [préparer une demande](https://digital-cleanup-day.fr/zero-trace/fr/courtiers/) sans compte Zéro Trace. Le service ne garantit pas l’anonymat. Voici ce qui se passe à chaque étape.

| Action | Qui peut voir quoi ? |
| --- | --- |
| Ouvrir la page | Le serveur reçoit une requête avec ton adresse IP et des informations sur ton navigateur. La page charge le registre complet. |
| Chercher, sélectionner, rédiger | Le module traite la recherche, le choix du courtier, ton nom, ton adresse électronique et le texte dans le navigateur. Il ne les envoie pas à Zéro Trace. |
| Ouvrir une source ou un formulaire | Tu contactes un site externe qui voit ta connexion. Le module ne préremplit pas son formulaire. |
| Copier une lettre | Le texte passe dans le presse-papiers. Son historique ou sa synchronisation peuvent en conserver une copie. |
| Ouvrir la messagerie | Le gestionnaire de courrier reçoit le destinataire, l’objet et le texte. Un brouillon peut être enregistré ou synchronisé avant tout envoi. |
| Envoyer | Le destinataire reçoit les informations transmises. Sa propre politique de confidentialité s’applique. |

## Traces sur ton appareil

Le module ne dépose aucun cookie. Sans sauvegarde, le suivi reste en mémoire. Si tu actives la conservation, le navigateur enregistre en clair l’identifiant du courtier, la date de confirmation de l’envoi et l’état de la demande. Le nom, l’adresse électronique et la lettre ne figurent pas dans cette sauvegarde.

Il n’y a pas d’expiration programmée. D’autres personnes utilisant ton profil de navigateur et les scripts de même origine peuvent lire ces données. La navigation privée, les réglages du navigateur ou la suppression des données du site peuvent faire disparaître le suivi. En cas d’erreur de stockage, vérifie le message affiché avant de quitter la page.

Pour retirer la sauvegarde, suis les [étapes du guide](guide.md). Si la suppression échoue, efface les données du site dans ton navigateur, en sachant que cela peut aussi affecter les autres services du même site. Ferme les autres onglets du module pour éviter qu’ils réenregistrent une ancienne liste.

## Traces sur le serveur

La préparation locale ne permet pas de déduire ce que conservent les journaux du serveur, les intermédiaires réseau ou les outils de mesure du site. La durée de conservation de ces traces reste à vérifier sur l’infrastructure. Cette notice décrit le module et complète les informations du site qui l’héberge.

[Architecture du module](architecture.md) · [Contrôles de publication](deploiement.md)
