import React from 'react';
import { Link } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';
import { useLangue } from '../providers/LangueProvider';

export default function PageIntrouvable() {
  const { t } = useLangue();

  return (
    <>
      <Seo title={t.introuvable.seoTitre} path="/404" noIndex />
      <section className="page-introuvable">
        <div className="conteneur">
          <p className="page-introuvable-code">{t.introuvable.code}</p>
          <h1>{t.introuvable.titre}</h1>
          <p>{t.introuvable.texte}</p>
          <div className="page-introuvable-liens">
            <Link className="bouton" to="/">{t.introuvable.accueil}</Link>
            <Link className="bouton bouton--secondaire" to="/projets">{t.introuvable.projets}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
