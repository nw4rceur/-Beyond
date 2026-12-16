# Historique des versions

## 9.1 — Bleu nuit, jaune signal et ouverture sans portrait

- Nouvelle palette bleu nuit et jaune signal, avec les accents azur, corail, sauge et lilas dans l’Atelier.
- Ouverture repensée : grande typographie surlignée, fiche technique à la place du portrait et bandeau de repères.
- « Mon portfolio » ajouté comme repère visible, titre de page et description ; introduction réécrite à la première personne et carte « En ce moment ».
- Le portrait n’apparaît plus que dans À propos ; l’accueil ne l’utilise plus.
- La boxe est présentée comme une activité appréciée, sans statut de boxeur à temps partiel.
- Images arrondies, ombres douces, anneau jaune au survol, sections rythmées et bloc contact jaune.
- En-tête avec monogramme HN, menu mobile plein écran et liens de contact.
- Photo Aracore recolorée en bleu nuit pour suivre la palette.
- Mise en page mobile revue : hauteur d’en-tête, titres, fiche, bandeau et pied de page.

## 9.0 — Portfolio trilingue et Atelier d’apparence

- Nouvelle ouverture sombre et typographique à l’accueil, avec portrait et repères de parcours.
- Site disponible en français, en anglais et en hindi, avec sélecteur visible et adresses `?lang=`.
- Ajout d’un thème clair à côté du thème sombre, avec cinq couleurs d’accent et deux densités.
- Trois agencements d’accueil, trois agencements de liste de projets et deux en-têtes.
- Réglages d’images : forme, cadrage, ajustement et teinte, au niveau global ou par projet.
- Animations au défilement par zone, intensité réglable, désactivation possible et respect du réglage système.
- Ordre et visibilité des sections de l’accueil modifiables depuis l’Atelier.
- Projets de cours ajoutés : carte de commande de moteur, banc de mesure pour capteur de température et supervision d’une ligne de tri.
- Catégorie « En cours » remplacée par « Projets de cours ».
- Atelier étendu : édition des fiches en trois langues, apparence complète, export et import unifié.
- La publication GitHub envoie désormais `src/data/projects.json` et `src/data/site-config.json`.
- L’identité publique utilise le nom complet « Huriel Nguimbi Nguimbi » ; « Beyond31 » ne reste qu’en signature du pied de page.
- Le pied de page ouvre sur « Voici mon labo ! ».
- Polices Schibsted Grotesk et Noto Sans Devanagari, métadonnées, plan du site et documentation mis à jour.

## 8.0 — Refonte éditoriale et atelier

- Refonte complète du design public : palette lavande et indigo, typographie Schibsted Grotesk, mises en page éditoriales sans cartes ni animations au défilement.
- Nouvelle photo de profil et nouvelles images optimisées pour Aracore et CRAPH.fr.
- Suppression d’Aracnet du site, des données et des fichiers publics.
- La rubrique « Projets universitaires » devient « En cours ».
- Compétences mises à jour : langage C, C# débutant, design PCB et Altium Designer remplacent l’ancienne mention du firmware.
- Parcours complété avec le BUT GEII, la boxe à temps partiel, le statut national étudiant-entrepreneur (SNEE) obtenu avec Aracore et l’engagement au CRAPH.
- Ajout d’un atelier privé sur `/atelier/31-nw4rceur` : modification des projets, gestion des images, export et import JSON, publication GitHub avec jeton fin.
- Les projets sont désormais lus dans `src/data/projects.json` et sauvegardés localement via `localStorage`.
- Ajout de `netlify.toml`, mise à jour des en-têtes de sécurité, du plan du site et des redirections.
- Retrait de `framer-motion` et nettoyage des anciens composants, pages et styles.
- Le dossier `build/` n’est plus suivi par Git.

## 7.7 — Lisibilité et portrait

- Espacement et retour à la ligne des technologies corrigés sur les cartes et les fiches de projet.
- Les projets universitaires sont indiqués comme « En construction » tant qu’ils ne sont pas finalisés.
- Remplacement du portrait par la nouvelle photo fournie.
- Logo agrandi dans l’en-tête et le pied de page.
- Signature « Vision · Travail · Passion » alignée et adaptée aux petits écrans.

## 7.6 — Mise à jour de l’identité et de la structure

- Remplacement de l’accroche d’accueil par « Vision · Travail · Passion ».
- Réécriture de la biographie et suppression des badges de présentation.
- Réorganisation des projets personnels et universitaires.
- Ajustements des cartes, du cadrage des photos et de l’affichage mobile.
- Révision de la section « SEO & qualité ».
- Noms de fichiers propres au site harmonisés en français.
- Nettoyage du fichier `.gitignore` et documentation de démarrage revue.
