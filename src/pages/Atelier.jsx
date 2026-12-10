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

const CLE_GITHUB = 'beyond31.atelier.github.v1';
const API_GITHUB = 'https://api.github.com';
const REPO_DEFAUT = 'nw4rceur/-Beyond';
const BRANCHE_DEFAUT = 'main';
const CHEMIN_DEFAUT = 'src/data/projects.json';
const MESSAGE_DEFAUT = 'Mise à jour des projets depuis l’atelier';

function lister(valeur) {
  return Array.isArray(valeur) ? valeur.join('\n') : '';
}

function versBrouillon(project) {
  return {
    ...project,
    stack: lister(project.stack),
    roles: lister(project.roles),
    brief: lister(project.brief),
    links: (project.links || []).map((link) => `${link.label} | ${link.href}`).join('\n'),
  };
}

function depuisBrouillon(brouillon) {
  return normalizeProject({
    ...brouillon,
    stack: brouillon.stack,
    roles: brouillon.roles,
    brief: brouillon.brief,
    links: brouillon.links,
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

function Champ({ label, large = false, children }) {
  return (
    <label className={`atelier-champ${large ? ' atelier-champ--large' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export default function Atelier() {
  const projects = useProjects();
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
    setJournal((lignes) => [...lignes, `${heure}  ${texte}`].slice(-120));
  }

  function modifierChamp(champ, valeur) {
    setBrouillon((actuel) => (actuel ? { ...actuel, [champ]: valeur } : actuel));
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

  function reinitialiser() {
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

    const contenu = `${JSON.stringify(liste, null, 2)}\n`;
    const blob = new Blob([contenu], { type: 'application/json' });
    const adresse = URL.createObjectURL(blob);
    const lien = document.createElement('a');
    lien.href = adresse;
    lien.download = `projects-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
    URL.revokeObjectURL(adresse);
    setMessage('Export JSON téléchargé.');
  }

  async function importer(event) {
    const fichier = event.target.files?.[0];
    event.target.value = '';
    if (!fichier) return;

    try {
      const texte = await fichier.text();
      const donnees = JSON.parse(texte);
      const brut = Array.isArray(donnees) ? donnees : donnees.projects;
      const liste = normalizeProjects(brut);

      if (!liste) {
        setMessage('Ce fichier ne contient pas une liste de projets.');
        return;
      }

      if (!window.confirm(`Remplacer les ${projects.length} projets actuels par ${liste.length} projet(s) importé(s) ?`)) {
        return;
      }

      setProjects(liste);
      setSelection(liste[0] ? liste[0].slug : null);
      setModifie(false);
      setMessage('Import JSON terminé.');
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
    if (!github.path.trim()) {
      setMessage('Indiquez le chemin du fichier JSON dans le dépôt.');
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
      const sha = await recupererSha(github.path);
      const contenu = `${JSON.stringify(liste, null, 2)}\n`;
      const reponse = await envoyerFichier(
        github.path,
        base64EnUtf8(contenu),
        github.message.trim() || MESSAGE_DEFAUT,
        sha
      );

      const projetFinal = liste.find((project) => project.slug === slugSelectionne) || liste[0] || null;

      setProjects(liste);
      setSelection(projetFinal ? projetFinal.slug : null);
      setBrouillon(projetFinal ? versBrouillon(projetFinal) : null);
      setModifie(false);
      setDerniereSauvegarde(Date.now());

      if (reponse.commit?.html_url) {
        setCommitUrl(reponse.commit.html_url);
        journaliser('Commit créé sur GitHub.');
      }

      journaliser('Publication terminée. Netlify reconstruira le site si le dépôt est connecté.');
      setMessage('Publication GitHub réussie.');
    } catch (erreur) {
      journaliser(`Erreur : ${erreur.message}`);
      setMessage(`Publication impossible : ${erreur.message}`);
    } finally {
      setPublication(false);
    }
  }

  const occupe = publication || testEnCours;
  const modifieDepuis = derniereSauvegarde ? dateCourte(derniereSauvegarde) : null;

  return (
    <div className="atelier">
      <Helmet>
        <html lang="fr" />
        <title>Atelier — Beyond31</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Helmet>

      <header className="atelier-entete">
        <div className="atelier-entete-gauche">
          <span className="atelier-titre">Atelier</span>
          <span className="atelier-sous-titre">beyond31 / projets</span>
        </div>

        <div className="atelier-actions">
          <a className="atelier-bouton" href="/" target="_blank" rel="noopener noreferrer">Voir le site</a>
          <button type="button" className="atelier-bouton" onClick={exporter}>Exporter</button>
          <button type="button" className="atelier-bouton" onClick={() => fichierJson.current?.click()}>
            Importer
          </button>
          <button
            type="button"
            className="atelier-bouton atelier-bouton--primaire"
            onClick={enregistrer}
            disabled={!modifie || !brouillon}
          >
            Enregistrer
          </button>
          <span className={modifie ? 'atelier-etat atelier-etat--modifie' : 'atelier-etat'}>
            {modifie ? 'Modifications non enregistrées' : 'À jour'}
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
            <button type="button" className="atelier-bouton atelier-bouton--danger" onClick={reinitialiser}>
              Réinitialiser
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
                  <h1>{projetSelectionne.name || 'Projet sans nom'}</h1>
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
                <p className="atelier-aide">
                  L’image est compressée et conservée dans le navigateur. À la publication, elle est envoyée dans
                  <code> public/images</code>, puis remplacée par son adresse définitive.
                  {fichierImage ? ` Dernier fichier choisi : ${fichierImage}.` : ''}
                </p>
              </section>

              <section className="atelier-section">
                <h2>Récit</h2>
                <div className="atelier-champs">
                  <Champ label="Le problème de départ" large>
                    <textarea
                      value={brouillon.challenge}
                      onChange={(event) => modifierChamp('challenge', event.target.value)}
                    />
                  </Champ>
                  <Champ label="Ce que le projet devait faire (une ligne par point)" large>
                    <textarea
                      value={brouillon.brief}
                      onChange={(event) => modifierChamp('brief', event.target.value)}
                    />
                  </Champ>
                  <Champ label="L’approche" large>
                    <textarea
                      value={brouillon.approach}
                      onChange={(event) => modifierChamp('approach', event.target.value)}
                    />
                  </Champ>
                  <Champ label="La construction" large>
                    <textarea
                      value={brouillon.build}
                      onChange={(event) => modifierChamp('build', event.target.value)}
                    />
                  </Champ>
                  <Champ label="Ce que j’en retiens" large>
                    <textarea
                      value={brouillon.learnings}
                      onChange={(event) => modifierChamp('learnings', event.target.value)}
                    />
                  </Champ>
                </div>
              </section>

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

              <section className="atelier-section atelier-publication" id="publication">
                <h2>Publication GitHub</h2>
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
                  <Champ label="Fichier JSON dans le dépôt">
                    <input
                      type="text"
                      value={github.path}
                      onChange={(event) => modifierGithub('path', event.target.value)}
                    />
                  </Champ>
                  <Champ label="Message du commit">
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
                    {publication ? 'Publication en cours…' : 'Publier sur GitHub'}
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
            </>
          )}
        </main>
      </div>
    </div>
  );
}
