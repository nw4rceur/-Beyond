import { useSyncExternalStore } from 'react';
import bundledProjects from './projects.json';

const STORAGE_KEY = 'beyond31.projects.v1';

const TEXT_FIELDS = [
  'name',
  'status',
  'kind',
  'headline',
  'preview',
  'intro',
  'imageAlt',
  'challenge',
  'approach',
  'build',
  'learnings',
];
const LIST_FIELDS = ['stack', 'roles', 'brief', 'links'];
const LANGUES_PROJET = ['en', 'hi'];
const FORMES = ['auto', 'douce', 'droite', 'arche', 'encadree'];
const CADRAGES = ['auto', 'paysage', 'photo', 'carre', 'portrait', 'libre'];
const AJUSTEMENTS = ['auto', 'cover', 'contain'];
const TEINTES = ['auto', 'aucune', 'indigo', 'nuit', 'sable', 'monochrome'];

function asList(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function choisir(valeur, liste) {
  return liste.includes(valeur) ? valeur : 'auto';
}

function normaliserTraduction(valeur = {}) {
  const source = valeur && typeof valeur === 'object' ? valeur : {};
  const traduction = {};

  TEXT_FIELDS.forEach((champ) => {
    traduction[champ] = String(source[champ] || '').trim();
  });

  traduction.brief = asList(source.brief);
  return traduction;
}

function normaliserTraductions(valeur) {
  const source = valeur && typeof valeur === 'object' ? valeur : {};
  return LANGUES_PROJET.reduce((traductions, langue) => {
    traductions[langue] = normaliserTraduction(source[langue]);
    return traductions;
  }, {});
}

export function normalizeProject(project = {}) {
  const normalized = {
    slug: String(project.slug || '').trim(),
    category: project.category === 'cours' || project.category === 'en-cours' ? 'cours' : 'personnel',
    name: String(project.name || '').trim(),
    year: String(project.year || '').trim(),
    status: String(project.status || '').trim(),
    kind: String(project.kind || '').trim(),
    headline: String(project.headline || '').trim(),
    preview: String(project.preview || '').trim(),
    intro: String(project.intro || '').trim(),
    url: String(project.url || '').trim(),
    image: String(project.image || '').trim(),
    imageAlt: String(project.imageAlt || '').trim(),
    challenge: String(project.challenge || '').trim(),
    approach: String(project.approach || '').trim(),
    build: String(project.build || '').trim(),
    learnings: String(project.learnings || '').trim(),
    stack: asList(project.stack),
    roles: asList(project.roles),
    brief: asList(project.brief),
    links: asList(project.links)
      .map((link) => {
        if (typeof link === 'string') {
          const [label, href] = link.split('|').map((part) => part.trim());
          return label && href ? { label, href } : null;
        }
        if (link && typeof link === 'object' && link.label && link.href) {
          return { label: String(link.label).trim(), href: String(link.href).trim() };
        }
        return null;
      })
      .filter(Boolean),
    traductions: normaliserTraductions(project.traductions),
    forme: choisir(project.forme, FORMES),
    cadrage: choisir(project.cadrage, CADRAGES),
    ajustement: choisir(project.ajustement, AJUSTEMENTS),
    teinte: choisir(project.teinte, TEINTES),
  };

  LIST_FIELDS.forEach((field) => {
    if (!Array.isArray(normalized[field])) normalized[field] = [];
  });

  return normalized;
}

export function normalizeProjects(value) {
  if (!Array.isArray(value)) return null;
  return value.map(normalizeProject).filter((project) => project.name || project.slug);
}

export function localiserProjet(project, langue = 'fr') {
  if (!project) return project;
  if (langue === 'fr' || !LANGUES_PROJET.includes(langue)) return project;

  const traduction = project.traductions?.[langue];
  if (!traduction) return project;

  const localise = { ...project };

  TEXT_FIELDS.forEach((champ) => {
    if (traduction[champ]) localise[champ] = traduction[champ];
  });

  if (Array.isArray(traduction.brief) && traduction.brief.length > 0) {
    localise.brief = traduction.brief;
  }

  return localise;
}

function readLocalProjects() {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeProjects(JSON.parse(raw));
  } catch {
    return null;
  }
}

let snapshot = null;
const listeners = new Set();

function readSnapshot() {
  if (snapshot === null) {
    snapshot = readLocalProjects() || normalizeProjects(bundledProjects) || [];
  }
  return snapshot;
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getProjects() {
  return readSnapshot();
}

export function setProjects(nextProjects) {
  const normalized = normalizeProjects(nextProjects) || [];
  snapshot = normalized;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Le site continue de fonctionner même si le stockage local est indisponible.
  }

  emit();
  return normalized;
}

export function resetProjects() {
  snapshot = normalizeProjects(bundledProjects) || [];

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Rien à faire : le contenu par défaut reste affiché.
  }

  emit();
  return snapshot;
}

export function createProject() {
  const year = String(new Date().getFullYear());
  const suffix = String(Date.now()).slice(-4);

  return normalizeProject({
    slug: `nouveau-projet-${suffix}`,
    category: 'personnel',
    name: 'Nouveau projet',
    year,
    status: 'En cours',
    kind: 'Projet',
    headline: 'Décrivez le projet en une phrase.',
    preview: 'Quelques lignes pour présenter le projet sur la page Projets.',
    intro: 'Le contexte, le besoin et ce qui a motivé le projet.',
    stack: [],
    roles: [],
    brief: [],
    links: [],
    forme: 'auto',
    cadrage: 'auto',
    ajustement: 'auto',
    teinte: 'auto',
  });
}

export function creerTraductionVide() {
  return normaliserTraduction();
}

export function useProjects() {
  return useSyncExternalStore(subscribe, getProjects, getProjects);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      snapshot = null;
      emit();
    }
  });
}
