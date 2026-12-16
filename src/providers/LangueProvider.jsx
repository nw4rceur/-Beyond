import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import fr from '../i18n/fr';
import en from '../i18n/en';
import hi from '../i18n/hi';

const CLE_LANGUE = 'beyond31.langue.v1';
const LANGUES = ['fr', 'en', 'hi'];
const DICTIONNAIRES = { fr, en, hi };

const LangueContext = createContext(null);

function fusionner(reference, valeur) {
  if (Array.isArray(valeur)) return valeur;
  if (valeur && typeof valeur === 'object') {
    const resultat = {};
    const cles = new Set([...Object.keys(reference || {}), ...Object.keys(valeur)]);

    cles.forEach((cle) => {
      resultat[cle] = fusionner(reference?.[cle], valeur[cle]);
    });

    return resultat;
  }

  return valeur === undefined ? reference : valeur;
}

function langueInitiale() {
  if (typeof window === 'undefined') return 'fr';

  try {
    const parametre = new URLSearchParams(window.location.search).get('lang');
    if (LANGUES.includes(parametre)) {
      window.localStorage.setItem(CLE_LANGUE, parametre);
      return parametre;
    }

    const stockee = window.localStorage.getItem(CLE_LANGUE);
    if (LANGUES.includes(stockee)) return stockee;

    const navigateur = String(window.navigator.language || '').slice(0, 2).toLowerCase();
    if (LANGUES.includes(navigateur)) return navigateur;
  } catch {
    // Le français reste la langue de secours.
  }

  return 'fr';
}

function mettreAJourUrl(langue) {
  if (typeof window === 'undefined') return;

  try {
    const url = new URL(window.location.href);
    if (langue === 'fr') url.searchParams.delete('lang');
    else url.searchParams.set('lang', langue);

    const nouvelle = `${url.pathname}${url.search}${url.hash}`;
    const actuelle = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nouvelle !== actuelle) window.history.replaceState(window.history.state, '', nouvelle);
  } catch {
    // Un échec de mise à jour de l’adresse ne doit pas bloquer la navigation.
  }
}

export function LangueProvider({ children }) {
  const [langue, setLangueEtat] = useState(langueInitiale);

  const setLangue = useCallback((suivante) => {
    if (!LANGUES.includes(suivante)) return;
    setLangueEtat(suivante);
    try {
      window.localStorage.setItem(CLE_LANGUE, suivante);
    } catch {
      // La langue reste active pour la session en cours.
    }
  }, []);

  useEffect(() => {
    const dansAtelier = window.location.pathname.startsWith('/atelier/');
    document.documentElement.lang = dansAtelier ? 'fr' : langue;
    if (!dansAtelier) mettreAJourUrl(langue);
  }, [langue]);

  useEffect(() => {
    function surRetour() {
      const parametre = new URLSearchParams(window.location.search).get('lang');
      if (LANGUES.includes(parametre)) setLangueEtat(parametre);
    }

    window.addEventListener('popstate', surRetour);
    return () => window.removeEventListener('popstate', surRetour);
  }, []);

  const valeur = useMemo(() => {
    const t = fusionner(fr, DICTIONNAIRES[langue] || fr);
    return {
      langue,
      setLangue,
      langues: LANGUES,
      t,
      locale: t.meta.locale,
    };
  }, [langue, setLangue]);

  return <LangueContext.Provider value={valeur}>{children}</LangueContext.Provider>;
}

export function useLangue() {
  const contexte = useContext(LangueContext);
  if (!contexte) throw new Error('useLangue doit être utilisé dans LangueProvider.');
  return contexte;
}

export { LANGUES };
