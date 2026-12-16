# Portfolio de Huriel Nguimbi Nguimbi

Portfolio personnel de Huriel Nguimbi Nguimbi, élève en BUT Génie électrique et informatique industrielle à Poitiers.

Le site présente Aracore, CRAPH.fr et trois projets de cours, les compétences travaillées, le parcours et les moyens de contact. Il existe en français, en anglais et en hindi, avec un thème sombre et un thème clair, autour d’une palette bleu nuit et jaune signal. Une page d’administration discrète, l’Atelier, permet de modifier les projets et l’apparence complète du site sans backend.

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

## Langues et thèmes

- Le sélecteur de langue de l’en-tête propose **Français**, **English** et **हिन्दी**.
- La langue choisie passe aussi par l’adresse (`?lang=en`, `?lang=hi`) et reste mémorisée dans le navigateur.
- Le sélecteur de thème propose le mode sombre et le mode clair. Le sombre est le thème par défaut ; l’ouverture et le pied de page restent sombres dans les deux modes.
- La palette de base associe un bleu nuit profond à un jaune signal. L’Atelier propose aussi les accents azur, corail, sauge et lilas.
- Pour l’accueil, le portrait n’est plus utilisé dans l’ouverture : il reste sur la page À propos.
- Le réglage système « réduire les animations » désactive les animations au défilement.

## Organisation

```text
public/                  Images, favicon, métadonnées, sitemap et fichiers servis tels quels
src/
  components/            En-tête, pied de page, visuels, animations et métadonnées SEO
  data/
    contenu-site.js      Profil, navigation, réseaux et catégories
    projects.json        Contenu publié des projets, en français avec traductions EN / HI
    projectStore.js      Lecture, normalisation, traduction et sauvegarde locale des projets
    site-config.json     Apparence livrée : thème, accents, mises en page, images, animations, sections
    siteStore.js         Lecture, normalisation et sauvegarde locale de l’apparence
  i18n/                  Dictionnaires français, anglais et hindi
  pages/                 Pages publiques et Atelier
  providers/             Langue et apparence partagées par toute l’application
  styles/                Styles publics et styles de l’Atelier
```

## Atelier privé

La page d’administration n’est pas liée depuis le site public :

```text
https://beyond31.online/atelier/31-nw4rceur
```

Elle permet de :

- modifier, ajouter, dupliquer, réordonner et supprimer les projets ;
- remplir chaque fiche en français, en anglais et en hindi ;
- compresser et prévisualiser les images ;
- choisir la forme, le cadrage, l’ajustement et la teinte des images ;
- régler l’ouverture de l’accueil, la liste des projets et l’en-tête ;
- choisir le thème par défaut, la couleur d’accent et la densité ;
- régler l’animation de chaque zone et son intensité ;
- changer l’ordre et la visibilité des sections de l’accueil ;
- exporter ou importer un fichier JSON contenant les projets et l’apparence ;
- publier les projets, les images et l’apparence directement sur GitHub.

Les modifications sont d’abord conservées dans le stockage local du navigateur. Elles ne sont visibles que sur l’appareil utilisé tant qu’elles n’ont pas été publiées.

### Publier sur GitHub

La publication utilise l’API GitHub depuis le navigateur. Il faut un jeton fin (fine-grained token), limité au dépôt du site, avec la permission **Contents : Read and write**. Le jeton est saisi dans l’Atelier et n’est jamais enregistré dans le dépôt.

Champs utilisés par défaut :

```text
Dépôt          : nw4rceur/-Beyond
Branche        : main
Fichier projets : src/data/projects.json
Fichier apparence : src/data/site-config.json
```

Après publication, Netlify reconstruit le site si le dépôt est connecté. Les images ajoutées dans l’Atelier sont envoyées dans `public/images/` et remplacées par leur adresse définitive dans le JSON.

La route de l’Atelier est exclue de l’indexation par une balise `noindex` et par l’en-tête `X-Robots-Tag` défini dans `public/_headers`. Elle ne constitue pas une protection par mot de passe : toute personne qui connaît l’adresse peut ouvrir l’interface, mais seules les personnes disposant d’un jeton GitHub peuvent publier.

## Déploiement Netlify

- Commande de build : `npm run build`
- Dossier à publier : `build`
- Version Node : 22

Le fichier `netlify.toml` reprend ces réglages. Les en-têtes de sécurité et la règle de secours pour l’application monopage sont dans `public/_headers` et `public/_redirects`.

## Site

https://beyond31.online
