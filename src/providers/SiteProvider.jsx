import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  CLE_THEME,
  appliquerAttributs,
  mettreAJourApparence,
  resetApparence,
  themeInitial,
  useApparence,
} from '../data/siteStore';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const apparence = useApparence();
  const [theme, setThemeEtat] = useState(themeInitial);

  const setTheme = useCallback((suivant) => {
    if (suivant !== 'sombre' && suivant !== 'clair') return;
    setThemeEtat(suivant);
  }, []);

  const basculerTheme = useCallback(() => {
    setThemeEtat((actuel) => (actuel === 'sombre' ? 'clair' : 'sombre'));
  }, []);

  const mettreAJour = useCallback((partiel) => mettreAJourApparence(partiel), []);
  const reinitialiser = useCallback(() => resetApparence(), []);

  useEffect(() => {
    appliquerAttributs(apparence, theme);

    try {
      window.localStorage.setItem(CLE_THEME, theme);
    } catch {
      // Le thème reste appliqué pour la session.
    }
  }, [apparence, theme]);

  useEffect(() => {
    function surStockage(event) {
      if (event.key !== CLE_THEME || (event.newValue !== 'clair' && event.newValue !== 'sombre')) return;
      setThemeEtat(event.newValue);
    }

    window.addEventListener('storage', surStockage);
    return () => window.removeEventListener('storage', surStockage);
  }, []);

  const valeur = useMemo(
    () => ({
      apparence,
      theme,
      setTheme,
      basculerTheme,
      mettreAJour,
      reinitialiser,
    }),
    [apparence, theme, setTheme, basculerTheme, mettreAJour, reinitialiser]
  );

  return <SiteContext.Provider value={valeur}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const contexte = useContext(SiteContext);
  if (!contexte) throw new Error('useSite doit être utilisé dans SiteProvider.');
  return contexte;
}
