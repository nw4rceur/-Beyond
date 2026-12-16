import React from 'react';
import { Link } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import { useLangue } from '../providers/LangueProvider';

export default function Competences() {
  const { t } = useLangue();
  const groupes = Object.entries(t.competencesPage.groupes);

  return (
    <>
      <Seo
        title={t.competencesPage.seoTitre}
        path="/expertise"
        description={t.competencesPage.seoDescription}
      />

      <Revele as="section" zone="entetes" className="entete-page">
        <div className="conteneur">
          <h1>{t.competencesPage.titre}</h1>
          <p>{t.competencesPage.intro}</p>
        </div>
      </Revele>

      <section className="section-competences-page">
        <div className="conteneur competences-page-grille">
          {groupes.map(([id, groupe], index) => (
            <Revele
              as="article"
              zone="listes"
              className="competence-page-item"
              key={id}
              id={id}
              style={{ '--index': Math.min(index, 6) }}
            >
              <h2>{groupe.titre}</h2>
              <p>{groupe.description}</p>
              <ul className="competence-liste-outils">
                {groupe.outils.map((outil) => <li key={outil}>{outil}</li>)}
              </ul>
            </Revele>
          ))}
        </div>

        <div className="conteneur apprentissage">
          <div className="entete-section entete-section--serre">
            <h2>{t.competencesPage.apprentissageTitre}</h2>
            <p>{t.competencesPage.apprentissageTexte}</p>
          </div>
          <ul className="apprentissage-liste">
            {t.competencesPage.apprentissage.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>

        <div className="conteneur competences-fin">
          <p>{t.competencesPage.finTexte}</p>
          <Link className="lien-texte" to="/projets">{t.competencesPage.finLien}</Link>
        </div>
      </section>
    </>
  );
}
