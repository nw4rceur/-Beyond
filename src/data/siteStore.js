import { useSyncExternalStore } from 'react';

import apparenceParDefaut from './site-config.json';

export const CLE_APPARENCE = 'beyond31.apparence.v1';
export const CLE_THEME = 'beyond31.theme.v1';

export const SECTIONS_ACCUEIL = [
  { id: 'hero', label: 'Ouverture' },
  { id: 'projets', label: 'Projets personnels' },
  { id: 'cours', label: 'Projets de cours' },
  { id: 'competences', label: 'Compétences' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'contact', label: 'Contact' },
];

export const THEMES = [
  { valeur: 'sombre', label: 'Sombre' },
  { valeur: 'clair', label: 'Clair' },
];

export const ACCENTS = [
  { valeur: 'jaune', label: 'Jaune signal' },
  { valeur: 'azur', label: 'Azur' },
  { valeur: 'corail', label: 'Corail' },
  { valeur: 'sauge', label: 'Sauge' },
  { valeur: 'lilas', label: 'Lilas' },
];

export const LAYOUTS_ACCUEIL = [
  { valeur: 'editorial', label: 'Éditorial — texte et carte du moment' },
  { valeur: 'affiche', label: 'Affiche — grand titre et carte' },
  { valeur: 'colonne', label: 'Colonne — titre centré' },
];

export const LAYOUTS_PROJETS = [
  { valeur: 'lignes', label: 'Lignes alternées' },
  { valeur: 'grille', label: 'Grille à deux colonnes' },
  { valeur: 'index', label: 'Index compact' },
];

export const LAYOUTS_ENTETE = [
  { valeur: 'classique', label: 'Classique — une seule ligne' },
  { valeur: 'centree', label: 'Centrée — nom au-dessus' },
];

export const FORMES_IMAGE = [
  { valeur: 'douce', label: 'Coins doux' },
  { valeur: 'droite', label: 'Angles droits' },
  { valeur: 'arche', label: 'Arche' },
  { valeur: 'encadree', label: 'Image encadrée' },
];

export const CADRAGES_IMAGE = [
  { valeur: 'paysage', label: 'Paysage 16 / 10' },
  { valeur: 'photo', label: 'Photo 4 / 3' },
  { valeur: 'carre', label: 'Carré' },
  { valeur: 'portrait', label: 'Portrait 3 / 4' },
  { valeur: 'libre', label: 'Format libre' },
];

export const AJUSTEMENTS_IMAGE = [
  { valeur: 'cover', label: 'Remplir le cadre' },
  { valeur: 'contain', label: 'Voir toute l’image' },
];

export const TEINTES_IMAGE = [
  { valeur: 'aucune', label: 'Couleurs naturelles' },
  { valeur: 'indigo', label: 'Voile bleu nuit' },
  { valeur: 'nuit', label: 'Noir et blanc' },
  { valeur: 'sable', label: 'Sépia adouci' },
  { valeur: 'monochrome', label: 'Monochrome contrasté' },
];

export const DENSITES = [
  { valeur: 'aeree', label: 'Aérée' },
  { valeur: 'compacte', label: 'Compacte' },
];

export const ANIMATIONS = [
  { valeur: 'aucune', label: 'Aucune' },
  { valeur: 'fondu', label: 'Fondu' },
  { valeur: 'montee', label: 'Montée' },
  { valeur: 'rideau', label: 'Rideau' },
  { valeur: 'zoom', label: 'Zoom doux' },
  { valeur: 'lateral', label: 'Latéral' },
];

export const INTENSITES_ANIMATION = [
  { valeur: 'douce', label: 'Douce' },
  { valeur: 'normale', label: 'Normale' },
  { valeur: 'forte', label: 'Forte' },
];

export const ZONES_ANIMATION = [
  { id: 'hero', label: 'Accueil — ouverture' },
  { id: 'projets', label: 'Accueil — projets' },
  { id: 'cours', label: 'Accueil — projets de cours' },
  { id: 'competences', label: 'Accueil — compétences' },
  { id: 'parcours', label: 'Accueil — parcours' },
  { id: 'contact', label: 'Accueil — contact' },
  { id: 'entetes', label: 'En-têtes des pages' },
  { id: 'listes', label: 'Listes de projets' },
  { id: 'fiches', label: 'Fiches projet' },
];

const VALEURS = {
  themes: THEMES.map((item) => item.valeur),
  accents: ACCENTS.map((item) => item.valeur),
  accueil: LAYOUTS_ACCUEIL.map((item) => item.valeur),
  projets: LAYOUTS_PROJETS.map((item) => item.valeur),
  entete: LAYOUTS_ENTETE.map((item) => item.valeur),
  formes: FORMES_IMAGE.map((item) => item.valeur),
  cadrages: CADRAGES_IMAGE.map((item) => item.valeur),
  ajustements: AJUSTEMENTS_IMAGE.map((item) => item.valeur),
  teintes: TEINTES_IMAGE.map((item) => item.valeur),
  densites: DENSITES.map((item) => item.valeur),
  animations: ANIMATIONS.map((item) => item.valeur),
  intensites: INTENSITES_ANIMATION.map((item) => item.valeur),
  zones: ZONES_ANIMATION.map((item) => item.id),
};

function choisir(valeur, liste, defaut) {
  return liste.includes(valeur) ? valeur : defaut;
}

function normaliserSections(valeur) {
  const brutes = Array.isArray(valeur) ? valeur : [];
  const resultat = [];
  const vues = new Set();

  brutes.forEach((entree) => {
    const id = typeof entree === 'string' ? entree : entree?.id;
    if (!VALEURS.zones.includes(id) && !SECTIONS_ACCUEIL.some((section) => section.id === id)) return;
    if (!SECTIONS_ACCUEIL.some((section) => section.id === id) || vues.has(id)) return;
    resultat.push({ id, visible: typeof entree === 'object' ? entree.visible !== false : true });
    vues.add(id);
  });

  SECTIONS_ACCUEIL.forEach((section) => {
    if (!vues.has(section.id)) resultat.push({ id: section.id, visible: true });
  });

  return resultat;
}

export function normaliserApparence(valeur) {
  const source = valeur && typeof valeur === 'object' ? valeur : {};
  const defaut = apparenceParDefaut;

  return {
    version: 1,
    theme: {
      defaut: choisir(source.theme?.defaut, VALEURS.themes, defaut.theme.defaut),
      accent: choisir(source.theme?.accent, VALEURS.accents, defaut.theme.accent),
    },
    layout: {
      accueil: choisir(source.layout?.accueil, VALEURS.accueil, defaut.layout.accueil),
      projets: choisir(source.layout?.projets, VALEURS.projets, defaut.layout.projets),
      entete: choisir(source.layout?.entete, VALEURS.entete, defaut.layout.entete),
    },
    images: {
      forme: choisir(source.images?.forme, VALEURS.formes, defaut.images.forme),
      cadrage: choisir(source.images?.cadrage, VALEURS.cadrages, defaut.images.cadrage),
      ajustement: choisir(source.images?.ajustement, VALEURS.ajustements, defaut.images.ajustement),
      teinte: choisir(source.images?.teinte, VALEURS.teintes, defaut.images.teinte),
    },
    animations: {
      actif: source.animations?.actif !== false,
      intensite: choisir(source.animations?.intensite, VALEURS.intensites, defaut.animations.intensite),
      zones: VALEURS.zones.reduce((zones, zone) => {
        zones[zone] = choisir(
          source.animations?.zones?.[zone],
          VALEURS.animations,
          defaut.animations.zones[zone] || 'aucune'
        );
        return zones;
      }, {}),
    },
    densite: choisir(source.densite, VALEURS.densites, defaut.densite),
    sectionsAccueil: normaliserSections(source.sectionsAccueil || defaut.sectionsAccueil),
  };
}

export function fusionnerApparence(base, partiel) {
  const source = base && typeof base === 'object' ? base : {};
  const ajout = partiel && typeof partiel === 'object' ? partiel : {};
  const fusion = {
    ...source,
    ...ajout,
    theme: { ...source.theme, ...ajout.theme },
    layout: { ...source.layout, ...ajout.layout },
    images: { ...source.images, ...ajout.images },
    animations: {
      ...source.animations,
      ...ajout.animations,
      zones: { ...source.animations?.zones, ...ajout.animations?.zones },
    },
  };

  return normaliserApparence(fusion);
}

function lireLocal() {
  if (typeof window === 'undefined') return null;

  try {
    const brut = window.localStorage.getItem(CLE_APPARENCE);
    if (!brut) return null;
    return normaliserApparence(JSON.parse(brut));
  } catch {
    return null;
  }
}

let snapshot = null;
const listeners = new Set();

function lireSnapshot() {
  if (snapshot === null) snapshot = lireLocal() || normaliserApparence(apparenceParDefaut);
  return snapshot;
}

function emettre() {
  listeners.forEach((listener) => listener());
}

export function souscrire(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getApparence() {
  return lireSnapshot();
}

export function setApparence(valeur) {
  const normalisee = normaliserApparence(valeur);
  snapshot = normalisee;

  try {
    window.localStorage.setItem(CLE_APPARENCE, JSON.stringify(normalisee));
  } catch {
    // L’apparence reste active pour la session en cours.
  }

  emettre();
  return normalisee;
}

export function mettreAJourApparence(partiel) {
  return setApparence(fusionnerApparence(lireSnapshot(), partiel));
}

export function resetApparence() {
  snapshot = normaliserApparence(apparenceParDefaut);

  try {
    window.localStorage.removeItem(CLE_APPARENCE);
  } catch {
    // Le site garde les réglages livrés.
  }

  emettre();
  return snapshot;
}

export function appliquerAttributs(apparence, theme) {
  if (typeof document === 'undefined') return;

  const html = document.documentElement;
  const reglages = normaliserApparence(apparence || apparenceParDefaut);
  const mode = VALEURS.themes.includes(theme) ? theme : reglages.theme.defaut;

  html.dataset.theme = mode;
  html.dataset.accent = reglages.theme.accent;
  html.dataset.densite = reglages.densite;
  html.style.colorScheme = mode;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'sombre' ? '#071226' : '#f1f4f9');
}

export function themeInitial() {
  const apparence = lireSnapshot();

  if (typeof window !== 'undefined') {
    try {
      const prefere = window.localStorage.getItem(CLE_THEME);
      if (VALEURS.themes.includes(prefere)) return prefere;
    } catch {
      // La préférence du système ou le thème par défaut prend le relais.
    }
  }

  return apparence.theme.defaut;
}

export function initialiserSite() {
  const apparence = lireSnapshot();
  appliquerAttributs(apparence, themeInitial());
}

export function useApparence() {
  return useSyncExternalStore(souscrire, getApparence, getApparence);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === CLE_APPARENCE || event.key === null) {
      snapshot = null;
      emettre();
    }
  });
}
