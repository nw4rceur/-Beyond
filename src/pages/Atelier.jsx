import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';

import { projectCategories } from '../data/contenu-site';
import {
  createProject,
  normalizeProject,
  normalizeProjects,
  resetProjects,
  setProjects,
  useProjects,
} from '../data/projectStore';
import {
  ACCENTS,
  AJUSTEMENTS_IMAGE,
  ANIMATIONS,
  CADRAGES_IMAGE,
  DENSITES,
  FORMES_IMAGE,
  INTENSITES_ANIMATION,
  LAYOUTS_ACCUEIL,
  LAYOUTS_ENTETE,
  LAYOUTS_PROJETS,
  SECTIONS_ACCUEIL,
  TEINTES_IMAGE,
  THEMES,
  ZONES_ANIMATION,
  normaliserApparence,
  setApparence,
} from '../data/siteStore';
import { useSite } from '../providers/SiteProvider';

const CLE_GITHUB = 'beyond31.atelier.github.v1';
const API_GITHUB = 'https://api.github.com';
const REPO_DEFAUT = 'nw4rceur/-Beyond';
const BRANCHE_DEFAUT = 'main';
const CHEMIN_DEFAUT = 'src/data/projects.json';
const CONFIG_DEFAUT = 'src/data/site-config.json';
const MESSAGE_DEFAUT = 'Mise à jour depuis l’atelier';

const LANGUES_FICHE = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
];

function lister(valeur) {
  return Array.isArray(valeur) ? valeur.join('\n') : '';
}

function versBrouillon(project) {
  const traduction = (valeur) => ({
    ...valeur,
    brief: lister(valeur?.brief),
  });

  return {
    ...project,
    stack: lister(project.stack),
    roles: lister(project.roles),
    brief: lister(project.brief),
    links: (project.links || []).map((link) => `${link.label} | ${link.href}`).join('\n'),
    traductions: {
      en: traduction(project.traductions?.en),
      hi: traduction(project.traductions?.hi),
    },
  };
}

function depuisBrouillon(brouillon) {
  return normalizeProject({
    ...brouillon,
    stack: brouillon.stack,
    roles: brouillon.roles,
    brief: brouillon.brief,
    links: brouillon.links,
    traductions: brouillon.traductions,
  });
}

function slugifier(valeur) {
  return String(valeur || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

function preparerProjet(brouillon, liste, ancienSlug) {
  const propre = depuisBrouillon(brouillon);
  propre.name = propre.name || 'Projet sans nom';
  propre.slug = propre.slug || slugifier(propre.name) || `projet-${Date.now().toString(36)}`;

  const slugBase = propre.slug;
  let slug = slugBase;
  let numero = 2;

  while (liste.some((project) => project.slug === slug && project.slug !== ancienSlug)) {
    slug = `${slugBase}-${numero}`;
    numero += 1;
  }

  propre.slug = slug;
  return propre;
}

function dateCourte(valeur) {
  return new Date(valeur).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function estDataUrl(valeur) {
  return typeof valeur === 'string' && valeur.startsWith('data:');
}

function tailleDataUrl(dataUrl) {
  const base64 = String(dataUrl).split(',')[1] || '';
  return Math.ceil((base64.length * 3) / 4);
}

function base64EnUtf8(texte) {
  const octets = new TextEncoder().encode(texte);
  let binaire = '';
  const morceau = 0x8000;

  for (let index = 0; index < octets.length; index += morceau) {
    binaire += String.fromCharCode.apply(null, octets.subarray(index, index + morceau));
  }

  return btoa(binaire);
}

function dataUrlEnMorceaux(dataUrl) {
  const entete = String(dataUrl).split(',')[0] || '';
  const base64 = String(dataUrl).split(',')[1] || '';
  const mime = /data:([^;]+)/.exec(entete)?.[1] || 'image/jpeg';
  const extension = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  return { base64, extension };
}

function encoderChemin(chemin) {
  return String(chemin)
    .split('/')
    .filter(Boolean)
    .map((partie) => encodeURIComponent(partie))
    .join('/');
}

function chargerImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Cette image ne peut pas être lue.'));
    image.src = source;
  });
}

function redimensionnerImage(image, coteMax, qualite) {
  const echelle = Math.min(1, coteMax / Math.max(image.naturalWidth, image.naturalHeight));
  const largeur = Math.max(1, Math.round(image.naturalWidth * echelle));
  const hauteur = Math.max(1, Math.round(image.naturalHeight * echelle));
  const toile = document.createElement('canvas');
  toile.width = largeur;
  toile.height = hauteur;

  const contexte = toile.getContext('2d');
  contexte.fillStyle = '#ffffff';
  contexte.fillRect(0, 0, largeur, hauteur);
  contexte.drawImage(image, 0, 0, largeur, hauteur);

  return toile.toDataURL('image/jpeg', qualite);
}

async function compresserImage(fichier) {
  const source = await new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resolve(lecteur.result);
    lecteur.onerror = () => reject(new Error('Le fichier n’a pas pu être ouvert.'));
    lecteur.readAsDataURL(fichier);
  });

  const image = await chargerImage(source);
  const essais = [
    { cote: 1600, qualite: 0.82 },
    { cote: 1400, qualite: 0.78 },
    { cote: 1200, qualite: 0.74 },
    { cote: 1000, qualite: 0.7 },
  ];

  let resultat = redimensionnerImage(image, essais[0].cote, essais[0].qualite);

  for (const essai of essais) {
    resultat = redimensionnerImage(image, essai.cote, essai.qualite);
    if (tailleDataUrl(resultat) <= 850 * 1024) break;
  }

  return resultat;
}

function lireGithub() {
  const base = {
    repo: REPO_DEFAUT,
    branch: BRANCHE_DEFAUT,
    path: CHEMIN_DEFAUT,
    configPath: CONFIG_DEFAUT,
    message: MESSAGE_DEFAUT,
    token: '',
    remember: false,
  };

  try {
    const brut = window.localStorage.getItem(CLE_GITHUB);
    if (!brut) return base;
    const donnees = JSON.parse(brut);
    return {
      ...base,
      ...donnees,
      token: donnees.remember ? String(donnees.token || '') : '',
    };
  } catch {
    return base;
  }
}

function Champ({ label, large = false, aide, children }) {
  return (
    <label className={`atelier-champ${large ? ' atelier-champ--large' : ''}`}>
      <span>{label}</span>
      {children}
      {aide && <small className="atelier-champ-aide">{aide}</small>}
    </label>
  );
}

function Selecteur({ label, valeur, options, onChange, aide, large = false }) {
  return (
    <Champ label={label} aide={aide} large={large}>
      <select value={valeur} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.valeur} value={option.valeur}>{option.label}</option>
        ))}
      </select>
    </Champ>
  );
}

export default function Atelier() {
  const projects = useProjects();
  const { apparence, mettreAJour, reinitialiser, setTheme } = useSite();
  const [onglet, setOnglet] = useState('projets');
  const [langueFiche, setLangueFiche] = useState('fr');
  const [selection, setSelection] = useState(null);
  const projetSelectionne = projects.find((project) => project.slug === selection) || projects[0] || null;
  const [brouillon, setBrouillon] = useState(() => (
    projetSelectionne ? versBrouillon(projetSelectionne) : null
  ));
  const [modifie, setModifie] = useState(false);
  const [message, setMessage] = useState('');
  const [derniereSauvegarde, setDerniereSauvegarde] = useState(null);
  const [fichierImage, setFichierImage] = useState(null);
  const [github, setGithub] = useState(lireGithub);
  const [journal, setJournal] = useState([]);
  const [publication, setPublication] = useState(false);
  const [testEnCours, setTestEnCours] = useState(false);
  const [commitUrl, setCommitUrl] = useState('');
  const fichierJson = useRef(null);

  const indexSelection = projetSelectionne
    ? projects.findIndex((project) => project.slug === projetSelectionne.slug)
    : -1;
  const projetAffiche = langueFiche === 'fr'
    ? projetSelectionne
    : {
        ...projetSelectionne,
        ...(projetSelectionne?.traductions?.[langueFiche] || {}),
      };

  useEffect(() => {
    if (!projetSelectionne) {
      setBrouillon(null);
      setModifie(false);
      return;
    }

    setBrouillon(versBrouillon(projetSelectionne));
    setModifie(false);
  }, [projetSelectionne]);

  useEffect(() => {
    try {
      const donnees = {
        repo: github.repo,
        branch: github.branch,
        path: github.path,
        configPath: github.configPath,
        message: github.message,
        remember: github.remember,
        token: github.remember ? github.token : '',
      };
      window.localStorage.setItem(CLE_GITHUB, JSON.stringify(donnees));
    } catch {
      // Le formulaire reste utilisable même sans stockage local.
    }
  }, [github]);

  function journaliser(texte) {
    const heure = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setJournal((lignes) => [...lignes, `${heure}  ${texte}`].slice(-140));
  }

  function modifierChamp(champ, valeur) {
    setBrouillon((actuel) => (actuel ? { ...actuel, [champ]: valeur } : actuel));
    setModifie(true);
  }

  function valeurTraduction(champ) {
    if (!brouillon) return '';
    if (langueFiche === 'fr') return brouillon[champ] ?? '';
    return brouillon.traductions?.[langueFiche]?.[champ] ?? '';
  }

  function modifierTraduction(champ, valeur) {
    setBrouillon((actuel) => {
      if (!actuel) return actuel;
      return {
        ...actuel,
        traductions: {
          ...actuel.traductions,
          [langueFiche]: {
            ...actuel.traductions?.[langueFiche],
            [champ]: valeur,
          },
        },
      };
    });
    setModifie(true);
  }

  function choisirProjet(slug) {
    if (modifie && !window.confirm('Changer de projet sans enregistrer les modifications en cours ?')) {
      return;
    }
    setSelection(slug);
    setMessage('');
  }

  function enregistrer() {
    if (!brouillon || !projetSelectionne) return;

    if (!brouillon.name.trim()) {
      setMessage('Le projet doit avoir un nom.');
      return;
    }

    const propre = preparerProjet(brouillon, projects, projetSelectionne.slug);
    const suivants = projects.map((project) => (
      project.slug === projetSelectionne.slug ? propre : project
    ));

    setProjects(suivants);
    setSelection(propre.slug);
    setBrouillon(versBrouillon(propre));
    setModifie(false);
    setDerniereSauvegarde(Date.now());
    setMessage('Projet enregistré dans ce navigateur.');
  }

  function ajouterProjet() {
    if (modifie && !window.confirm('Créer un projet sans enregistrer les modifications en cours ?')) {
      return;
    }

    const nouveau = createProject();
    let slug = nouveau.slug;
    let numero = 2;

    while (projects.some((project) => project.slug === slug)) {
      slug = `${nouveau.slug}-${numero}`;
      numero += 1;
    }

    const projet = { ...nouveau, slug };
    setProjects([...projects, projet]);
    setSelection(projet.slug);
    setLangueFiche('fr');
    setMessage('Nouveau projet créé. Complétez les champs puis enregistrez.');
  }

  function listeEffective() {
    if (!modifie || !brouillon || !projetSelectionne) return projects;

    const propre = preparerProjet(brouillon, projects, projetSelectionne.slug);
    return projects.map((project) => (
      project.slug === projetSelectionne.slug ? propre : project
    ));
  }

  function dupliquerProjet() {
    if (!projetSelectionne) return;

    if (modifie && !window.confirm(
      'Dupliquer la dernière version enregistrée ? Les modifications en cours ne seront pas copiées.'
    )) {
      return;
    }

    const suffixe = Date.now().toString(36).slice(-4);
    const copie = {
      ...projetSelectionne,
      name: `${projetSelectionne.name} (copie)`,
      slug: `${projetSelectionne.slug}-copie-${suffixe}`,
    };

    setProjects([...projects, copie]);
    setSelection(copie.slug);
    setMessage('Projet dupliqué.');
  }

  function supprimerProjet() {
    if (!projetSelectionne) return;

    if (!window.confirm(`Supprimer « ${projetSelectionne.name} » ? Cette action n’est pas annulable.`)) {
      return;
    }

    const index = projects.findIndex((project) => project.slug === projetSelectionne.slug);
    const suivants = projects.filter((project) => project.slug !== projetSelectionne.slug);
    const prochain = suivants[Math.min(index, suivants.length - 1)] || null;

    setProjects(suivants);
    setSelection(prochain ? prochain.slug : null);
    setMessage(suivants.length > 0 ? 'Projet supprimé.' : 'Il ne reste aucun projet. Vous pouvez en créer un.');
  }

  function deplacerProjet(direction) {
    if (!projetSelectionne) return;

    const index = projects.findIndex((project) => project.slug === projetSelectionne.slug);
    const cible = index + direction;
    if (cible < 0 || cible >= projects.length) return;

    const suivants = [...projects];
    const [element] = suivants.splice(index, 1);
    suivants.splice(cible, 0, element);
    setProjects(suivants);
  }

  function reinitialiserProjets() {
    if (!window.confirm('Revenir aux projets livrés avec le site ? Les modifications de ce navigateur seront supprimées.')) {
      return;
    }

    const suivants = resetProjects();
    setSelection(suivants[0] ? suivants[0].slug : null);
    setModifie(false);
    setMessage('Projets réinitialisés depuis le contenu du site.');
  }

  function exporter() {
    const liste = listeEffective();
    const imagesLocales = liste.some((project) => estDataUrl(project.image));

    if (imagesLocales && !window.confirm(
      'Certaines images sont encore stockées dans le navigateur. Elles seront incluses en base64 dans le fichier JSON. Continuer ?'
    )) {
      return;
    }

    const contenu = `${JSON.stringify({
      version: 2,
      exporteLe: new Date().toISOString(),
      projects: liste,
      apparence,
    }, null, 2)}\n`;
    const blob = new Blob([contenu], { type: 'application/json' });
    const adresse = URL.createObjectURL(blob);
    const lien = document.createElement('a');
    lien.href = adresse;
    lien.download = `atelier-portfolio-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
    URL.revokeObjectURL(adresse);
    setMessage('Export téléchargé : projets et apparence dans un seul fichier.');
  }

  async function importer(event) {
    const fichier = event.target.files?.[0];
    event.target.value = '';
    if (!fichier) return;

    try {
      const texte = await fichier.text();
      const donnees = JSON.parse(texte);
      const brut = Array.isArray(donnees) ? donnees : donnees.projects || donnees.projets;
      const liste = brut ? normalizeProjects(brut) : null;
      const apparenceImportee = !Array.isArray(donnees) && donnees.apparence
        ? normaliserApparence(donnees.apparence)
        : null;

      if (!liste && !apparenceImportee) {
        setMessage('Ce fichier ne contient ni projets ni apparence exploitables.');
        return;
      }

      const resume = [
        liste ? `${liste.length} projet(s)` : null,
        apparenceImportee ? 'l’apparence complète' : null,
      ].filter(Boolean).join(' et ');

      if (!window.confirm(`Remplacer les contenus actuels par ${resume} ?`)) {
        return;
      }

      if (liste) {
        setProjects(liste);
        setSelection(liste[0] ? liste[0].slug : null);
        setModifie(false);
      }

      if (apparenceImportee) {
        setApparence(apparenceImportee);
        setTheme(apparenceImportee.theme.defaut);
      }

      setMessage(`Import terminé : ${resume}.`);
    } catch (erreur) {
      setMessage(`Import impossible : ${erreur.message}`);
    }
  }

  async function choisirImage(event) {
    const fichier = event.target.files?.[0];
    event.target.value = '';
    if (!fichier) return;

    if (!fichier.type.startsWith('image/')) {
      setMessage('Choisissez un fichier image.');
      return;
    }

    setFichierImage(fichier.name);
    setMessage('Préparation de l’image…');

    try {
      const image = await compresserImage(fichier);
      modifierChamp('image', image);
      setMessage(
        `Image prête (${Math.round(tailleDataUrl(image) / 1024)} Ko). Elle sera envoyée sur GitHub à la publication.`
      );
    } catch (erreur) {
      setMessage(`Image impossible à préparer : ${erreur.message}`);
    }
  }

  function modifierGithub(champ, valeur) {
    setGithub((actuel) => ({ ...actuel, [champ]: valeur }));
  }

  function enregistrerApparence(partiel, texte = 'Apparence enregistrée dans ce navigateur.') {
    mettreAJour(partiel);
    setMessage(texte);
  }

  function reinitialiserApparence() {
    if (!window.confirm('Revenir à l’apparence livrée avec le site ? Les réglages de ce navigateur seront supprimés.')) {
      return;
    }

    const config = reinitialiser();
    setTheme(config.theme.defaut);
    setMessage('Apparence réinitialisée.');
  }

  function deplacerSection(index, direction) {
    const suivantes = [...apparence.sectionsAccueil];
    const cible = index + direction;
    if (cible < 0 || cible >= suivantes.length) return;

    const [element] = suivantes.splice(index, 1);
    suivantes.splice(cible, 0, element);
    enregistrerApparence({ sectionsAccueil: suivantes }, 'Ordre des sections mis à jour.');
  }

  function basculerSection(id, visible) {
    const suivantes = apparence.sectionsAccueil.map((section) => (
      section.id === id ? { ...section, visible } : section
    ));
    enregistrerApparence({ sectionsAccueil: suivantes }, 'Visibilité des sections mise à jour.');
  }

  function modifierAnimation(zone, valeur) {
    enregistrerApparence({ animations: { zones: { [zone]: valeur } } }, 'Animation mise à jour.');
  }

  async function requeteGithub(chemin, options = {}) {
    const entetes = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${github.token.trim()}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    };

    const reponse = await fetch(`${API_GITHUB}${chemin}`, { ...options, headers: entetes });
    const donnees = await reponse.json().catch(() => ({}));

    if (!reponse.ok) {
      const erreur = new Error(donnees.message || `Erreur GitHub (${reponse.status})`);
      erreur.statut = reponse.status;
      throw erreur;
    }

    return donnees;
  }

  function verifierConfiguration() {
    if (!github.token.trim()) {
      setMessage('Saisissez un jeton GitHub.');
      return false;
    }
    if (github.repo.split('/').filter(Boolean).length !== 2) {
      setMessage('Le dépôt doit être indiqué sous la forme propriétaire/dépôt.');
      return false;
    }
    if (!github.path.trim() || !github.configPath.trim()) {
      setMessage('Indiquez les deux chemins de fichier dans le dépôt.');
      return false;
    }
    if (github.path.trim() === github.configPath.trim()) {
      setMessage('Les fichiers des projets et de l’apparence doivent être différents.');
      return false;
    }
    return true;
  }

  async function testerJeton() {
    if (!verifierConfiguration()) return;

    setTestEnCours(true);
    setMessage('');
    journaliser('Test du jeton GitHub…');

    try {
      const utilisateur = await requeteGithub('/user');
      journaliser(`Jeton valide. Connecté en tant que ${utilisateur.login}.`);

      const depot = await requeteGithub(`/repos/${github.repo.trim()}`);
      journaliser(`Dépôt accessible : ${depot.full_name}. Branche par défaut : ${depot.default_branch}.`);

      if (github.branch && depot.default_branch && github.branch !== depot.default_branch) {
        journaliser(`Attention : la branche indiquée est « ${github.branch} », la branche par défaut est « ${depot.default_branch} ».`);
      }

      setMessage('Jeton GitHub valide.');
    } catch (erreur) {
      journaliser(`Erreur : ${erreur.message}`);
      setMessage(`Test impossible : ${erreur.message}`);
    } finally {
      setTestEnCours(false);
    }
  }

  async function recupererSha(chemin) {
    try {
      const donnees = await requeteGithub(`/repos/${github.repo.trim()}/contents/${encoderChemin(chemin)}?ref=${encodeURIComponent(github.branch)}`);
      return donnees.sha;
    } catch (erreur) {
      if (erreur.statut === 404) return null;
      throw erreur;
    }
  }

  async function envoyerFichier(chemin, base64, messageCommit, sha = null) {
    const corps = {
      message: messageCommit,
      content: base64,
      branch: github.branch,
      ...(sha ? { sha } : {}),
    };

    return requeteGithub(`/repos/${github.repo.trim()}/contents/${encoderChemin(chemin)}`, {
      method: 'PUT',
      body: JSON.stringify(corps),
    });
  }

  async function publier() {
    if (!verifierConfiguration() || publication) return;

    setPublication(true);
    setJournal([]);
    setCommitUrl('');
    setMessage('');
    journaliser('Préparation de la publication…');

    let liste = projects.map((project) => ({ ...project }));
    let slugSelectionne = projetSelectionne ? projetSelectionne.slug : null;

    if (modifie && brouillon && projetSelectionne) {
      const propre = preparerProjet(brouillon, projects, projetSelectionne.slug);
      liste = liste.map((project) => (
        project.slug === projetSelectionne.slug ? propre : project
      ));
      slugSelectionne = propre.slug;
      journaliser('Les modifications du formulaire sont incluses dans la publication.');
    }

    try {
      let numeroImage = 0;

      for (const project of liste) {
        if (!estDataUrl(project.image)) continue;

        numeroImage += 1;
        const { base64, extension } = dataUrlEnMorceaux(project.image);
        const nomFichier = `${slugifier(project.slug || project.name)}-${Date.now().toString(36)}-${numeroImage}.${extension}`;
        const cheminImage = `public/images/${nomFichier}`;

        journaliser(`Envoi de l’image de « ${project.name} »…`);
        await envoyerFichier(cheminImage, base64, `Ajout de l’image ${project.name}`);
        project.image = `/images/${nomFichier}`;
        journaliser(`Image envoyée : /images/${nomFichier}`);
      }

      journaliser(`Mise à jour de ${github.path}…`);
      const shaProjets = await recupererSha(github.path);
      const contenuProjets = `${JSON.stringify(liste, null, 2)}\n`;
      const reponseProjets = await envoyerFichier(
        github.path,
        base64EnUtf8(contenuProjets),
        `${github.message.trim() || MESSAGE_DEFAUT} — projets`,
        shaProjets
      );

      journaliser(`Mise à jour de ${github.configPath}…`);
      const shaConfig = await recupererSha(github.configPath);
      const contenuConfig = `${JSON.stringify(apparence, null, 2)}\n`;
      const reponseConfig = await envoyerFichier(
        github.configPath,
        base64EnUtf8(contenuConfig),
        `${github.message.trim() || MESSAGE_DEFAUT} — apparence`,
        shaConfig
      );

      const projetFinal = liste.find((project) => project.slug === slugSelectionne) || liste[0] || null;

      setProjects(liste);
      setSelection(projetFinal ? projetFinal.slug : null);
      setBrouillon(projetFinal ? versBrouillon(projetFinal) : null);
      setModifie(false);
      setDerniereSauvegarde(Date.now());

      const urlCommit = reponseConfig.commit?.html_url || reponseProjets.commit?.html_url;
      if (urlCommit) {
        setCommitUrl(urlCommit);
        journaliser('Commits créés sur GitHub.');
      }

      journaliser('Publication terminée. Netlify reconstruira le site si le dépôt est connecté.');
      setMessage('Publication GitHub réussie : projets et apparence sont à jour.');
    } catch (erreur) {
      journaliser(`Erreur : ${erreur.message}`);
      setMessage(`Publication impossible : ${erreur.message}`);
    } finally {
      setPublication(false);
    }
  }

  const occupe = publication || testEnCours;
  const modifieDepuis = derniereSauvegarde ? dateCourte(derniereSauvegarde) : null;
  const estTraduction = langueFiche !== 'fr';

  return (
    <div className="atelier">
      <Helmet defer={false}>
        <html lang="fr" />
        <title>Atelier — Huriel Nguimbi Nguimbi</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Helmet>

      <header className="atelier-entete">
        <div className="atelier-entete-gauche">
          <span className="atelier-titre">Atelier</span>
          <span className="atelier-sous-titre">contenu, apparence, publication</span>
        </div>

        <div className="atelier-actions">
          <a className="atelier-bouton" href="/" target="_blank" rel="noopener noreferrer">Voir le site</a>
          <button type="button" className="atelier-bouton" onClick={exporter}>Exporter</button>
          <button type="button" className="atelier-bouton" onClick={() => fichierJson.current?.click()}>
            Importer
          </button>
          {onglet === 'projets' && (
            <button
              type="button"
              className="atelier-bouton atelier-bouton--primaire"
              onClick={enregistrer}
              disabled={!modifie || !brouillon}
            >
              Enregistrer
            </button>
          )}
          <span className={modifie ? 'atelier-etat atelier-etat--modifie' : 'atelier-etat'}>
            {modifie ? 'Projet non enregistré' : 'À jour'}
          </span>
        </div>

        <input
          ref={fichierJson}
          type="file"
          accept="application/json,.json"
          onChange={importer}
          hidden
        />
      </header>

      <nav className="atelier-onglets" aria-label="Sections de l’atelier">
        {[
          { id: 'projets', label: 'Projets' },
          { id: 'apparence', label: 'Apparence' },
          { id: 'publication', label: 'Publication' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={onglet === item.id ? 'atelier-onglet atelier-onglet--actif' : 'atelier-onglet'}
            aria-current={onglet === item.id ? 'page' : undefined}
            onClick={() => {
              setOnglet(item.id);
              setMessage('');
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {onglet === 'projets' && (
        <div className="atelier-corps">
          <aside className="atelier-liste">
            <div className="atelier-liste-entete">
              <h2>Projets</h2>
              <button type="button" className="atelier-bouton atelier-bouton--large" onClick={ajouterProjet}>
                Nouveau projet
              </button>
            </div>

            <div className="atelier-projets">
              {projects.length === 0 && (
                <p className="atelier-note">Aucun projet. Créez une première fiche.</p>
              )}

              {projects.map((project) => (
                <button
                  key={project.slug}
                  type="button"
                  className={`atelier-projet${projetSelectionne && project.slug === projetSelectionne.slug ? ' atelier-projet--actif' : ''}`}
                  onClick={() => choisirProjet(project.slug)}
                >
                  <strong>{project.name || 'Projet sans nom'}</strong>
                  <span>
                    {projectCategories[project.category] || project.category}
                    {project.year ? ` · ${project.year}` : ''}
                    {project.status ? ` · ${project.status}` : ''}
                  </span>
                </button>
              ))}
            </div>

            <div className="atelier-liste-pied">
              <p className="atelier-note">
                Les modifications restent dans ce navigateur. Publiez-les pour les envoyer sur GitHub.
              </p>
              <button type="button" className="atelier-bouton atelier-bouton--danger" onClick={reinitialiserProjets}>
                Réinitialiser les projets
              </button>
            </div>
          </aside>

          <main className="atelier-editeur">
            {!brouillon || !projetSelectionne ? (
              <div className="atelier-vide">
                <h1>Atelier</h1>
                <p>Aucun projet sélectionné. Créez un projet depuis la liste.</p>
              </div>
            ) : (
              <>
                <div className="atelier-editeur-entete">
                  <div>
                    <h1>{projetAffiche?.name || 'Projet sans nom'}</h1>
                    <p>
                      {projetSelectionne.slug}
                      {modifieDepuis ? ` — dernier enregistrement à ${modifieDepuis}` : ''}
                    </p>
                  </div>

                  <div className="atelier-toolbar">
                    <button
                      type="button"
                      className="atelier-bouton atelier-bouton--petit"
                      onClick={() => deplacerProjet(-1)}
                      disabled={indexSelection <= 0}
                    >
                      Monter
                    </button>
                    <button
                      type="button"
                      className="atelier-bouton atelier-bouton--petit"
                      onClick={() => deplacerProjet(1)}
                      disabled={indexSelection < 0 || indexSelection >= projects.length - 1}
                    >
                      Descendre
                    </button>
                    <button type="button" className="atelier-bouton atelier-bouton--petit" onClick={dupliquerProjet}>
                      Dupliquer
                    </button>
                    <a
                      className="atelier-bouton atelier-bouton--petit"
                      href={`/projets/${projetSelectionne.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Voir la fiche
                    </a>
                    <button
                      type="button"
                      className="atelier-bouton atelier-bouton--petit atelier-bouton--danger"
                      onClick={supprimerProjet}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>

                {message && <p className="atelier-message">{message}</p>}

                <div className="atelier-langues">
                  <span>Langue de la fiche</span>
                  <div className="atelier-langues-boutons" role="group" aria-label="Langue de la fiche">
                    {LANGUES_FICHE.map((langue) => (
                      <button
                        key={langue.code}
                        type="button"
                        className={langueFiche === langue.code ? 'atelier-langue atelier-langue--actif' : 'atelier-langue'}
                        aria-pressed={langueFiche === langue.code}
                        onClick={() => setLangueFiche(langue.code)}
                      >
                        {langue.label}
                      </button>
                    ))}
                  </div>
                  {estTraduction && (
                    <p className="atelier-aide">
                      Les champs laissés vides reprennent automatiquement le français sur le site.
                    </p>
                  )}
                </div>

                {!estTraduction && (
                  <>
                    <section className="atelier-section">
                      <h2>Identité</h2>
                      <div className="atelier-champs">
                        <Champ label="Nom">
                          <input
                            type="text"
                            value={brouillon.name}
                            onChange={(event) => modifierChamp('name', event.target.value)}
                          />
                        </Champ>
                        <Champ label="Identifiant dans l’adresse (slug)">
                          <input
                            type="text"
                            value={brouillon.slug}
                            onChange={(event) => modifierChamp('slug', event.target.value)}
                          />
                        </Champ>
                        <Champ label="Catégorie">
                          <select
                            value={brouillon.category}
                            onChange={(event) => modifierChamp('category', event.target.value)}
                          >
                            {Object.entries(projectCategories).map(([valeur, libelle]) => (
                              <option key={valeur} value={valeur}>{libelle}</option>
                            ))}
                          </select>
                        </Champ>
                        <Champ label="Année">
                          <input
                            type="text"
                            value={brouillon.year}
                            onChange={(event) => modifierChamp('year', event.target.value)}
                          />
                        </Champ>
                        <Champ label="Statut">
                          <input
                            type="text"
                            value={brouillon.status}
                            onChange={(event) => modifierChamp('status', event.target.value)}
                          />
                        </Champ>
                        <Champ label="Type de projet">
                          <input
                            type="text"
                            value={brouillon.kind}
                            onChange={(event) => modifierChamp('kind', event.target.value)}
                          />
                        </Champ>
                      </div>
                    </section>

                    <section className="atelier-section">
                      <h2>Présentation</h2>
                      <div className="atelier-champs">
                        <Champ label="Accroche" large>
                          <input
                            type="text"
                            value={brouillon.headline}
                            onChange={(event) => modifierChamp('headline', event.target.value)}
                          />
                        </Champ>
                        <Champ label="Résumé pour la page Projets" large>
                          <textarea
                            value={brouillon.preview}
                            onChange={(event) => modifierChamp('preview', event.target.value)}
                          />
                        </Champ>
                        <Champ label="Contexte" large>
                          <textarea
                            value={brouillon.intro}
                            onChange={(event) => modifierChamp('intro', event.target.value)}
                          />
                        </Champ>
                      </div>
                    </section>

                    <section className="atelier-section">
                      <h2>Image</h2>
                      <div className="atelier-image-grille">
                        <div className="atelier-apercu">
                          {brouillon.image ? (
                            <img src={brouillon.image} alt={brouillon.imageAlt || 'Aperçu du projet'} />
                          ) : (
                            <span>Aucune image</span>
                          )}
                        </div>

                        <div className="atelier-champs">
                          <Champ label="Fichier image" large>
                            <input className="atelier-fichier" type="file" accept="image/*" onChange={choisirImage} />
                          </Champ>
                          <Champ label="Chemin de l’image" large>
                            <input
                              type="text"
                              value={brouillon.image}
                              onChange={(event) => modifierChamp('image', event.target.value)}
                              placeholder="/images/nom-de-l-image.jpg"
                            />
                          </Champ>
                          <Champ label="Description de l’image" large>
                            <input
                              type="text"
                              value={brouillon.imageAlt}
                              onChange={(event) => modifierChamp('imageAlt', event.target.value)}
                            />
                          </Champ>
                          <div className="atelier-champ atelier-champ--large">
                            <button
                              type="button"
                              className="atelier-bouton atelier-bouton--petit"
                              onClick={() => modifierChamp('image', '')}
                            >
                              Retirer l’image
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="atelier-champs atelier-champs--images">
                        <Selecteur
                          label="Forme de l’image"
                          valeur={brouillon.forme}
                          options={[{ valeur: 'auto', label: 'Réglage global' }, ...FORMES_IMAGE]}
                          onChange={(valeur) => modifierChamp('forme', valeur)}
                        />
                        <Selecteur
                          label="Cadrage"
                          valeur={brouillon.cadrage}
                          options={[{ valeur: 'auto', label: 'Réglage global' }, ...CADRAGES_IMAGE]}
                          onChange={(valeur) => modifierChamp('cadrage', valeur)}
                        />
                        <Selecteur
                          label="Ajustement"
                          valeur={brouillon.ajustement}
                          options={[{ valeur: 'auto', label: 'Réglage global' }, ...AJUSTEMENTS_IMAGE]}
                          onChange={(valeur) => modifierChamp('ajustement', valeur)}
                        />
                        <Selecteur
                          label="Teinte"
                          valeur={brouillon.teinte}
                          options={[{ valeur: 'auto', label: 'Réglage global' }, ...TEINTES_IMAGE]}
                          onChange={(valeur) => modifierChamp('teinte', valeur)}
                        />
                      </div>

                      <p className="atelier-aide">
                        L’image est compressée et conservée dans le navigateur. À la publication, elle est envoyée dans
                        <code> public/images</code>, puis remplacée par son adresse définitive.
                        {fichierImage ? ` Dernier fichier choisi : ${fichierImage}.` : ''}
                      </p>
                    </section>
                  </>
                )}

                {estTraduction && (
                  <section className="atelier-section">
                    <h2>Identité traduite</h2>
                    <div className="atelier-champs">
                      <Champ label="Nom">
                        <input
                          type="text"
                          value={valeurTraduction('name')}
                          onChange={(event) => modifierTraduction('name', event.target.value)}
                        />
                      </Champ>
                      <Champ label="Statut">
                        <input
                          type="text"
                          value={valeurTraduction('status')}
                          onChange={(event) => modifierTraduction('status', event.target.value)}
                        />
                      </Champ>
                      <Champ label="Type de projet">
                        <input
                          type="text"
                          value={valeurTraduction('kind')}
                          onChange={(event) => modifierTraduction('kind', event.target.value)}
                        />
                      </Champ>
                      <Champ label="Description de l’image">
                        <input
                          type="text"
                          value={valeurTraduction('imageAlt')}
                          onChange={(event) => modifierTraduction('imageAlt', event.target.value)}
                        />
                      </Champ>
                    </div>
                  </section>
                )}

                {estTraduction && (
                  <section className="atelier-section">
                    <h2>Présentation traduite</h2>
                    <div className="atelier-champs">
                      <Champ label="Accroche" large>
                        <input
                          type="text"
                          value={valeurTraduction('headline')}
                          onChange={(event) => modifierTraduction('headline', event.target.value)}
                        />
                      </Champ>
                      <Champ label="Résumé pour la page Projets" large>
                        <textarea
                          value={valeurTraduction('preview')}
                          onChange={(event) => modifierTraduction('preview', event.target.value)}
                        />
                      </Champ>
                      <Champ label="Contexte" large>
                        <textarea
                          value={valeurTraduction('intro')}
                          onChange={(event) => modifierTraduction('intro', event.target.value)}
                        />
                      </Champ>
                    </div>
                  </section>
                )}

                <section className="atelier-section">
                  <h2>{estTraduction ? 'Récit traduit' : 'Récit'}</h2>
                  <div className="atelier-champs">
                    <Champ label="Le problème de départ" large>
                      <textarea
                        value={valeurTraduction('challenge')}
                        onChange={(event) => (estTraduction
                          ? modifierTraduction('challenge', event.target.value)
                          : modifierChamp('challenge', event.target.value))}
                      />
                    </Champ>
                    <Champ label="Ce que le projet devait faire (une ligne par point)" large>
                      <textarea
                        value={valeurTraduction('brief')}
                        onChange={(event) => (estTraduction
                          ? modifierTraduction('brief', event.target.value)
                          : modifierChamp('brief', event.target.value))}
                      />
                    </Champ>
                    <Champ label="L’approche" large>
                      <textarea
                        value={valeurTraduction('approach')}
                        onChange={(event) => (estTraduction
                          ? modifierTraduction('approach', event.target.value)
                          : modifierChamp('approach', event.target.value))}
                      />
                    </Champ>
                    <Champ label="La construction" large>
                      <textarea
                        value={valeurTraduction('build')}
                        onChange={(event) => (estTraduction
                          ? modifierTraduction('build', event.target.value)
                          : modifierChamp('build', event.target.value))}
                      />
                    </Champ>
                    <Champ label="Ce que j’en retiens" large>
                      <textarea
                        value={valeurTraduction('learnings')}
                        onChange={(event) => (estTraduction
                          ? modifierTraduction('learnings', event.target.value)
                          : modifierChamp('learnings', event.target.value))}
                      />
                    </Champ>
                  </div>
                </section>

                {!estTraduction && (
                  <section className="atelier-section">
                    <h2>Technique et liens</h2>
                    <div className="atelier-champs">
                      <Champ label="Outils (un par ligne)">
                        <textarea
                          value={brouillon.stack}
                          onChange={(event) => modifierChamp('stack', event.target.value)}
                        />
                      </Champ>
                      <Champ label="Rôles (un par ligne)">
                        <textarea
                          value={brouillon.roles}
                          onChange={(event) => modifierChamp('roles', event.target.value)}
                        />
                      </Champ>
                      <Champ label="Adresse du site">
                        <input
                          type="url"
                          value={brouillon.url}
                          onChange={(event) => modifierChamp('url', event.target.value)}
                          placeholder="https://exemple.fr"
                        />
                      </Champ>
                      <Champ label="Liens (Libellé | adresse, un par ligne)">
                        <textarea
                          value={brouillon.links}
                          onChange={(event) => modifierChamp('links', event.target.value)}
                          placeholder="Voir le projet | https://exemple.fr"
                        />
                      </Champ>
                    </div>
                  </section>
                )}
              </>
            )}
          </main>
        </div>
      )}

      {onglet === 'apparence' && (
        <main className="atelier-panneau">
          {message && <p className="atelier-message">{message}</p>}

          <div className="atelier-editeur-entete">
            <div>
              <h1>Apparence du site</h1>
              <p>Chaque réglage est enregistré dans ce navigateur et repris par le site public.</p>
            </div>
            <div className="atelier-toolbar">
              <a className="atelier-bouton atelier-bouton--petit" href="/" target="_blank" rel="noopener noreferrer">
                Voir le site
              </a>
              <button
                type="button"
                className="atelier-bouton atelier-bouton--petit atelier-bouton--danger"
                onClick={reinitialiserApparence}
              >
                Réinitialiser l’apparence
              </button>
            </div>
          </div>

          <section className="atelier-section">
            <h2>Thème et couleur</h2>
            <div className="atelier-champs">
              <Selecteur
                label="Thème par défaut"
                valeur={apparence.theme.defaut}
                options={THEMES}
                onChange={(valeur) => {
                  enregistrerApparence({ theme: { defaut: valeur } }, 'Thème par défaut mis à jour.');
                  setTheme(valeur);
                }}
                aide="Le visiteur peut toujours basculer clair / sombre depuis l’en-tête."
              />
              <Selecteur
                label="Couleur d’accent"
                valeur={apparence.theme.accent}
                options={ACCENTS}
                onChange={(valeur) => enregistrerApparence({ theme: { accent: valeur } }, 'Couleur d’accent mise à jour.')}
              />
              <Selecteur
                label="Densité générale"
                valeur={apparence.densite}
                options={DENSITES}
                onChange={(valeur) => enregistrerApparence({ densite: valeur }, 'Densité mise à jour.')}
              />
            </div>
          </section>

          <section className="atelier-section">
            <h2>Agencement</h2>
            <div className="atelier-champs">
              <Selecteur
                label="Ouverture de l’accueil"
                valeur={apparence.layout.accueil}
                options={LAYOUTS_ACCUEIL}
                onChange={(valeur) => enregistrerApparence({ layout: { accueil: valeur } }, 'Ouverture mise à jour.')}
              />
              <Selecteur
                label="Liste des projets"
                valeur={apparence.layout.projets}
                options={LAYOUTS_PROJETS}
                onChange={(valeur) => enregistrerApparence({ layout: { projets: valeur } }, 'Liste des projets mise à jour.')}
              />
              <Selecteur
                label="En-tête"
                valeur={apparence.layout.entete}
                options={LAYOUTS_ENTETE}
                onChange={(valeur) => enregistrerApparence({ layout: { entete: valeur } }, 'En-tête mis à jour.')}
              />
            </div>
          </section>

          <section className="atelier-section">
            <h2>Forme des images</h2>
            <p className="atelier-aide">
              Ces réglages s’appliquent aux images qui n’ont pas de réglage propre dans leur fiche projet.
            </p>
            <div className="atelier-champs">
              <Selecteur
                label="Forme"
                valeur={apparence.images.forme}
                options={FORMES_IMAGE}
                onChange={(valeur) => enregistrerApparence({ images: { forme: valeur } }, 'Forme des images mise à jour.')}
              />
              <Selecteur
                label="Cadrage"
                valeur={apparence.images.cadrage}
                options={CADRAGES_IMAGE}
                onChange={(valeur) => enregistrerApparence({ images: { cadrage: valeur } }, 'Cadrage mis à jour.')}
              />
              <Selecteur
                label="Ajustement"
                valeur={apparence.images.ajustement}
                options={AJUSTEMENTS_IMAGE}
                onChange={(valeur) => enregistrerApparence({ images: { ajustement: valeur } }, 'Ajustement mis à jour.')}
              />
              <Selecteur
                label="Teinte"
                valeur={apparence.images.teinte}
                options={TEINTES_IMAGE}
                onChange={(valeur) => enregistrerApparence({ images: { teinte: valeur } }, 'Teinte mise à jour.')}
              />
            </div>
          </section>

          <section className="atelier-section">
            <h2>Animations</h2>
            <div className="atelier-champs">
              <div className="atelier-champ atelier-champ--large atelier-case">
                <label>
                  <input
                    type="checkbox"
                    checked={apparence.animations.actif}
                    onChange={(event) => enregistrerApparence(
                      { animations: { actif: event.target.checked } },
                      event.target.checked ? 'Animations activées.' : 'Animations désactivées.'
                    )}
                  />
                  Activer les animations au défilement
                </label>
              </div>
              <Selecteur
                label="Intensité"
                valeur={apparence.animations.intensite}
                options={INTENSITES_ANIMATION}
                onChange={(valeur) => enregistrerApparence({ animations: { intensite: valeur } }, 'Intensité mise à jour.')}
                aide="Le réglage système « réduire les animations » reste prioritaire."
              />
            </div>

            <div className="atelier-animations">
              {ZONES_ANIMATION.map((zone) => (
                <Selecteur
                  key={zone.id}
                  label={zone.label}
                  valeur={apparence.animations.zones[zone.id]}
                  options={ANIMATIONS}
                  onChange={(valeur) => modifierAnimation(zone.id, valeur)}
                />
              ))}
            </div>
          </section>

          <section className="atelier-section">
            <h2>Ordre et visibilité des sections d’accueil</h2>
            <p className="atelier-aide">
              Utilisez les flèches pour changer l’ordre. Une section décochée disparaît de l’accueil.
            </p>
            <ol className="atelier-sections">
              {apparence.sectionsAccueil.map((section, index) => {
                const infos = SECTIONS_ACCUEIL.find((item) => item.id === section.id);
                return (
                  <li key={section.id}>
                    <label className="atelier-section-case">
                      <input
                        type="checkbox"
                        checked={section.visible}
                        onChange={(event) => basculerSection(section.id, event.target.checked)}
                      />
                      {infos?.label || section.id}
                    </label>
                    <div className="atelier-section-actions">
                      <button
                        type="button"
                        className="atelier-bouton atelier-bouton--petit"
                        onClick={() => deplacerSection(index, -1)}
                        disabled={index === 0}
                      >
                        Monter
                      </button>
                      <button
                        type="button"
                        className="atelier-bouton atelier-bouton--petit"
                        onClick={() => deplacerSection(index, 1)}
                        disabled={index === apparence.sectionsAccueil.length - 1}
                      >
                        Descendre
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </main>
      )}

      {onglet === 'publication' && (
        <main className="atelier-panneau">
          {message && <p className="atelier-message">{message}</p>}

          <div className="atelier-editeur-entete">
            <div>
              <h1>Publication GitHub</h1>
              <p>Les projets, les images et l’apparence partent dans le même dépôt.</p>
            </div>
          </div>

          <section className="atelier-section atelier-publication">
            <p className="atelier-aide">
              Le jeton est utilisé uniquement dans ce navigateur. Utilisez un jeton fin, limité à ce dépôt,
              avec la permission <strong>Contents : Read and write</strong>. Ne partagez jamais ce jeton.
            </p>

            <div className="atelier-champs">
              <Champ label="Dépôt (propriétaire/dépôt)">
                <input
                  type="text"
                  value={github.repo}
                  onChange={(event) => modifierGithub('repo', event.target.value)}
                />
              </Champ>
              <Champ label="Branche">
                <input
                  type="text"
                  value={github.branch}
                  onChange={(event) => modifierGithub('branch', event.target.value)}
                />
              </Champ>
              <Champ label="Fichier des projets">
                <input
                  type="text"
                  value={github.path}
                  onChange={(event) => modifierGithub('path', event.target.value)}
                />
              </Champ>
              <Champ label="Fichier de l’apparence">
                <input
                  type="text"
                  value={github.configPath}
                  onChange={(event) => modifierGithub('configPath', event.target.value)}
                />
              </Champ>
              <Champ label="Message du commit" large>
                <input
                  type="text"
                  value={github.message}
                  onChange={(event) => modifierGithub('message', event.target.value)}
                />
              </Champ>
              <Champ label="Jeton GitHub" large>
                <input
                  type="password"
                  value={github.token}
                  onChange={(event) => modifierGithub('token', event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="github_pat_…"
                />
              </Champ>
              <div className="atelier-champ atelier-champ--large atelier-case">
                <label>
                  <input
                    type="checkbox"
                    checked={github.remember}
                    onChange={(event) => modifierGithub('remember', event.target.checked)}
                  />
                  Se souvenir du jeton sur cet appareil
                </label>
              </div>
            </div>

            <div className="atelier-publication-actions">
              <button
                type="button"
                className="atelier-bouton"
                onClick={testerJeton}
                disabled={occupe}
              >
                {testEnCours ? 'Test en cours…' : 'Tester le jeton'}
              </button>
              <button
                type="button"
                className="atelier-bouton atelier-bouton--primaire"
                onClick={publier}
                disabled={occupe}
              >
                {publication ? 'Publication en cours…' : 'Publier projets et apparence'}
              </button>
              <a
                className="atelier-lien"
                href="https://github.com/settings/tokens?type=beta"
                target="_blank"
                rel="noopener noreferrer"
              >
                Créer un jeton fin
              </a>
            </div>

            {commitUrl && (
              <p className="atelier-commit">
                Commit publié : <a href={commitUrl} target="_blank" rel="noopener noreferrer">{commitUrl}</a>
              </p>
            )}

            <div className="atelier-journal" aria-live="polite">
              {journal.length === 0 ? (
                <span className="atelier-note">Aucune opération pour le moment.</span>
              ) : (
                journal.map((ligne, index) => <p key={`${ligne}-${index}`}>{ligne}</p>)
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
