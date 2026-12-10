import { useSyncExternalStore } from 'react';
import bundledProjects from './projects.json';

const STORAGE_KEY = 'beyond31.projects.v1';

const listFields = ['stack', 'roles', 'brief', 'links'];

function asList(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

export function normalizeProject(project = {}) {
  const normalized = {
    slug: String(project.slug || '').trim(),
    category: project.category === 'en-cours' ? 'en-cours' : 'personnel',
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
  };

  listFields.forEach((field) => {
    if (!Array.isArray(normalized[field])) normalized[field] = [];
  });

  return normalized;
}

export function normalizeProjects(value) {
  if (!Array.isArray(value)) return null;
  return value.map(normalizeProject).filter((project) => project.name || project.slug);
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
  });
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
