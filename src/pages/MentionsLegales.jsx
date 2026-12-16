import React from 'react';

import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import { profile } from '../data/contenu-site';
import { useLangue } from '../providers/LangueProvider';

export function Legal() {
  const { t } = useLangue();

  return (
    <>
      <Seo
        title={t.legalPage.seoTitre}
        path="/mentions-legales"
        description={t.legalPage.seoDescription}
      />

      <Revele as="section" zone="entetes" className="page-texte">
        <div className="conteneur page-texte-contenu">
          <h1>{t.legalPage.titre}</h1>

          <h2>{t.legalPage.editeurTitre}</h2>
          <p>{t.legalPage.editeurTexte}</p>
          <p>
            {t.legalPage.contact} : <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>

          <h2>{t.legalPage.responsableTitre}</h2>
          <p>{t.legalPage.responsableTexte}</p>

          <h2>{t.legalPage.hebergementTitre}</h2>
          <p>{t.legalPage.hebergementTexte}</p>

          <h2>{t.legalPage.proprieteTitre}</h2>
          <p>{t.legalPage.proprieteTexte}</p>
        </div>
      </Revele>
    </>
  );
}

export function Privacy() {
  const { t } = useLangue();

  return (
    <>
      <Seo
        title={t.privacyPage.seoTitre}
        path="/confidentialite"
        description={t.privacyPage.seoDescription}
      />

      <Revele as="section" zone="entetes" className="page-texte">
        <div className="conteneur page-texte-contenu">
          <h1>{t.privacyPage.titre}</h1>
          <p>{t.privacyPage.intro}</p>

          <h2>{t.privacyPage.donneesTitre}</h2>
          <p>{t.privacyPage.donneesTexte}</p>

          <h2>{t.privacyPage.audienceTitre}</h2>
          <p>{t.privacyPage.audienceTexte}</p>

          <h2>{t.privacyPage.stockageTitre}</h2>
          <p>{t.privacyPage.stockageTexte}</p>

          <h2>{t.privacyPage.securiteTitre}</h2>
          <p>{t.privacyPage.securiteTexte}</p>
        </div>
      </Revele>
    </>
  );
}
