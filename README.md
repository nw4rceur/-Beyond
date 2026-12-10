# Beyond31

Portfolio personnel de Huriel Nguimbi, élève en BUT Génie électrique et informatique industrielle à Poitiers.

Le site présente deux projets menés en dehors des cours (Aracore et CRAPH.fr), les compétences travaillées, le parcours et les moyens de contact. Une page d’administration discrète permet de modifier les projets sans backend.

## Démarrer

Il faut Node.js 18, 20 ou 22 et npm.

```bash
npm install
npm start
```

Le site s’ouvre sur l’adresse locale indiquée par React.

## Vérifier et compiler

```bash
npm run check
npm run build
```

`npm run check` lance les tests puis la compilation. Le dossier `build/` est généré automatiquement et n’est pas suivi par Git.

## Organisation

```text
public/                  Images, favicon, métadonnées et fichiers servis tels quels
src/
  components/            En-tête, pied de page, visuel de projet et métadonnées SEO
  data/
    contenu-site.js      Profil, navigation, compétences et parcours
    projects.json        Contenu publié des projets
    projectStore.js      Lecture, normalisation et sauvegarde locale des projets
  pages/                 Pages publiques et atelier d’administration
  styles/                Styles publics et styles de l’atelier
```

Les noms propres au site sont en français. Les commentaires sont réservés aux choix qui méritent une explication.

## Atelier privé

La page d’administration n’est pas liée depuis le site public :

```text
https://beyond31.online/atelier/31-nw4rceur
```

Elle permet de :

- modifier, ajouter, dupliquer, réordonner et supprimer les projets ;
- compresser et prévisualiser les images ;
- exporter ou importer un fichier JSON ;
- publier les projets et les images directement sur GitHub.

Les modifications sont d’abord conservées dans le stockage local du navigateur. Elles ne sont visibles que sur l’appareil utilisé tant qu’elles n’ont pas été publiées.

### Publier sur GitHub

La publication utilise l’API GitHub depuis le navigateur. Il faut un jeton fin (fine-grained token), limité au dépôt du site, avec la permission **Contents : Read and write**. Le jeton est saisi dans l’atelier et n’est jamais enregistré dans le dépôt.

Champs utilisés par défaut :

```text
Dépôt   : nw4rceur/-Beyond
Branche : main
Fichier : src/data/projects.json
```

Après publication, Netlify reconstruit le site si le dépôt est connecté. Les images ajoutées dans l’atelier sont envoyées dans `public/images/` et remplacées par leur adresse définitive dans le JSON.

La route de l’atelier est exclue de l’indexation par une balise `noindex` et par l’en-tête `X-Robots-Tag` défini dans `public/_headers`. Elle ne constitue pas une protection par mot de passe : toute personne qui connaît l’adresse peut ouvrir l’interface, mais seules les personnes disposant d’un jeton GitHub peuvent publier.

## Déploiement Netlify

- Commande de build : `npm run build`
- Dossier à publier : `build`
- Version Node : 22

Le fichier `netlify.toml` reprend ces réglages. Les en-têtes de sécurité et la règle de secours pour l’application monopage sont dans `public/_headers` et `public/_redirects`.

## Site

https://beyond31.online
