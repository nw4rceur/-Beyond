import React from 'react';

import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import { useLangue } from '../providers/LangueProvider';

export default function Projets() {
  const { t } = useLangue();

  return (
    <>
      <Seo
        title={t.projetsPage.seoTitre}
        path="/projets"
        description={t.projetsPage.seoDescription}
      />

      <Revele as="section" zone="entetes" className="section-liste-projets">
        <div className="conteneur">
          <div className="projets-universitaires-en-cours">
            <h1>{t.projetsPage.titre}</h1>
          </div>
        </div>
      </Revele>
    </>
  );
}
