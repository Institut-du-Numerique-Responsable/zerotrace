# Première version de Zéro Trace

État au 2 janvier 2027 : le guide est en ligne en six langues, avec les assistants IA, les comptes oubliés et, en français, les courtiers en données et le tri des comptes. Les cases ci-dessous restent à cocher par une personne.

Pour le Digital Cleanup Day, nous avons commencé par les assistants IA. Une personne doit pouvoir retrouver ses conversations et sa mémoire, comprendre ce qu’elle risque de perdre et choisir ce qu’elle souhaite effacer. Elle garde la main sur son compte.

Le guide reprend les six gestes du registre. Il charge les trois fiches à l’ouverture de la page pour que le serveur ne puisse pas déduire du téléchargement quel assistant la personne a choisi. Le navigateur oublie les coches au rechargement. Elles décrivent ce que la personne a fait. Seul l’éditeur peut confirmer l’effacement sur ses serveurs.

## Essayer le guide

Suivre les [instructions de lancement](../../README.fr.md). Pour contrôler les libellés, s’arrêter avant le bouton qui supprime les données.

- [ ] Suivre chaque procédure sur ordinateur puis sur téléphone. L’équipe a lu les libellés de ChatGPT à l’écran le 20 décembre 2026. Ceux de Claude et de Mistral viennent de l’aide des éditeurs (`verifieSur: documentation`).
- [ ] Faire relire l’allemand, le néerlandais, l’espagnol et l’italien par des personnes dont c’est la langue, et relever le nom des boutons dans ces langues. Le guide les cite en anglais.
- [ ] Vérifier les liens directs et les liens d’aide pour chaque assistant. Si l’éditeur change ses menus, indiquer comment atteindre le réglage depuis l’accueil.
- [ ] À 320 pixels de large et à 200 % de zoom, vérifier que les consignes restent lisibles. Parcourir le guide au clavier et écouter les changements de progression avec un lecteur d’écran.
- [ ] Cocher une étape, changer d’assistant et revenir. Vérifier que la coche appartient au bon assistant. Recharger la page pour effacer le bilan.
- [x] Désigner une personne qui recevra l’alerte mensuelle de GitHub et reverra les fiches signalées. Fait le 1er janvier 2027 : l’alerte arrive au compte `gridboy`. Elle couvre aussi, depuis le 2 janvier, la copie des contacts d’Unlock My Data.

La conception prévoit aussi la suppression des fichiers. Pour chaque assistant, vérifier où l’éditeur conserve les fichiers après la suppression d’une conversation avant de rédiger les consignes. Pour les réseaux sociaux, commencer par un service que l’équipe peut vérifier sur les deux supports.

## Préparer le pilote « Comptes oubliés »

La [discussion nº 3](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/3) prévoit des services cochés par défaut. Nous proposons de revoir ce choix. Une personne qui sélectionne « Voyage » peut encore avoir besoin d’une réservation. Un envoi en bloc pourrait aussi révéler son adresse à des services qu’elle n’a jamais utilisés.

Avant le pilote, décider ensemble si chaque destinataire doit faire l’objet d’un choix explicite. Présenter le courrier, les destinataires et l’adresse de réponse avant la confirmation finale. Conserver l’exclusion des services d’aide aux victimes.

Pour les essais internes, utiliser des adresses fictives et un relais de test. L’équipe doit pouvoir reprendre un envoi interrompu, comme le décrit le [ticket nº 7](https://github.com/Institut-du-Numerique-Responsable/zerotrace/issues/7). Elle doit aussi vérifier la suppression des données en base, y compris les adresses sans confirmation au bout de 24 heures. La personne doit pouvoir effacer son suivi et annuler ses envois en attente.

Avant de communiquer un taux de réponse, préciser ce que l’INR compte. Aujourd’hui, si dix personnes obtiennent toutes une réponse à leur seconde demande, le calcul sur le premier envoi affiche 0 %. Pour mesurer les réponses après relance, il faudra rattacher chaque relance à sa demande. Seules les personnes qui ont accepté de participer au calcul doivent y figurer.

## Choix technique

Le guide fonctionne en JavaScript dans le navigateur. Le serveur utilise Node.js et le SDK Unlock My Data. Nous proposons de conserver cet ensemble pour le pilote.

Pour évaluer [Blood](https://github.com/anomalyco/blood), on peut reproduire les deux incidents du ticket nº 7 dans un modèle de file d’attente, sans adresses réelles. Un second contributeur pourra comparer les deux versions en essayant d’ajouter une règle de reprise. Cet essai reste indépendant du site et de sa mise en ligne.
