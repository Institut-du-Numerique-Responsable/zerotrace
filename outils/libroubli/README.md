# Zéro Trace · Libroubli — préversion française

Ouvrir ../../site/fr/courtiers/index.html. Le lien de retour suppose une installation dans Zéro Trace.
Le registre reprend 40 fiches marquées vise_ue=true dans la recherche GitHub sur gridboy/libroubli au commit 68e45b5ae9ffba142a222c301701eb0b3d44d0bf. Il ne couvre pas tout le registre. Les fiches YAML sont fournies dans amont. Le modèle français est propre à cette version. Code sous EUPL 1.2, voir ../../site/fr/courtiers/licence.txt et credits.txt.

## Vérifications depuis ce dossier

- python3 importer.py avec PyYAML régénère le registre à partir de la sélection locale.
- node test.cjs teste les fonctions dans un DOM simulé.
- python3 verifier.py nécessite Playwright et Chromium. Ce test local vérifie le parcours sur écran étroit, le stockage et les requêtes. Le refaire en HTTPS sur une préversion avant publication. Contrôler aussi les liens externes, les destinataires, la messagerie et le comportement si le stockage est bloqué.
- python3 integrer.py /chemin/vers/copie/site ajoute le module et le lien sur une copie de Zéro Trace. Reporter le lien dans le générateur si la navigation est régénérée.

## Rise

Depuis le poste SSH habituel, ./livrer.sh prépare une copie privée de la version active avec le module. Il ne modifie ni current ni Nginx. Contrôler la différence avec la version active avant d’utiliser la procédure de publication Zéro Trace. Ne pas publier le dossier de travail complet.

Avant mise en ligne, contrôler avec l’administrateur les blocs Nginx applicables à /zero-trace/fr/../../site/fr/courtiers/ et ses ressources, y compris les redirections. Appliquer access_log off dans les emplacements concernés, vérifier les journaux hérités, erreurs, proxy, Matomo et sauvegardes. Vérifier également la page d’entrée du guide. Tester une visite repérable sans données personnelles et contrôler les journaux. Prévoir frame-ancestors 'none' par en-tête CSP HTTP. Ne pas annoncer d’anonymat réseau.

Le suivi facultatif est stocké en clair dans localStorage du domaine. Un navigateur partagé, les scripts de même origine, une extension, le presse-papiers ou la messagerie peuvent conserver des traces. Le suivi ne confirme pas la réception. Aucun envoi automatique ni relance automatique.
