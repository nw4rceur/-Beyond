import React, { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import MiseEnPage from './components/MiseEnPage';
import Accueil from './pages/Accueil';
import Projets from './pages/Projets';
import DetailProjet from './pages/DetailProjet';
import Competences from './pages/Competences';
import APropos from './pages/APropos';
import Contact from './pages/Contact';
import PageIntrouvable from './pages/PageIntrouvable';
import Atelier from './pages/Atelier';
import { Legal, Privacy } from './pages/MentionsLegales';

function RemonterEnHaut() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}

function SitePublic() {
  return (
    <MiseEnPage>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/projets" element={<Projets />} />
        <Route path="/projets/:slug" element={<DetailProjet />} />
        <Route path="/expertise" element={<Competences />} />
        <Route path="/a-propos" element={<APropos />} />
        <Route path="/studio" element={<Navigate to="/a-propos" replace />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/mentions-legales" element={<Legal />} />
        <Route path="/confidentialite" element={<Privacy />} />
        <Route path="*" element={<PageIntrouvable />} />
      </Routes>
    </MiseEnPage>
  );
}

export default function App() {
  return (
    <>
      <RemonterEnHaut />
      <Routes>
        <Route path="/atelier/31-nw4rceur/*" element={<Atelier />} />
        <Route path="*" element={<SitePublic />} />
      </Routes>
    </>
  );
}
