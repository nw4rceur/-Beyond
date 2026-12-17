import React from 'react';

import CarteProjet from '../components/CarteProjet';
import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import { localiserProjet, useProjects } from '../data/projectStore';
import { useLangue } from '../providers/LangueProvider';

export default function Projets() {
  const projects = useProjects();
  const { langue, t } = useLangue();
  const projectsLocalises = projects.map((project) => localiserProjet(project, langue));

  return (
    <>
      <Seo
        title={t.projetsPage.seoTitre}
        path="/projets"
        description={t.projetsPage.seoDescription}
      />

      <Revele as="header" zone="entetes" className="entete-page">
        <div className="conteneur">
          <h1>{t.projetsPage.titre}</h1>
          {t.projetsPage.intro && <p>{t.projetsPage.intro}</p>}
        </div>
      </Revele>

      <Revele as="section" zone="listes" className="section-liste-projets">
        <div className="conteneur">
          {projectsLocalises.length > 0 ? (
            <div className="projets-vedettes">
              {projectsLocalises.map((project, index) => (
                <CarteProjet
                  key={project.slug}
                  project={project}
                  t={t}
                  heading="h2"
                  priority={index === 0}
                  details
                />
              ))}
            </div>
          ) : (
            <div className="projets-universitaires-en-cours">
              <h2>{t.projetsPage.vide}</h2>
            </div>
          )}
        </div>
      </Revele>
    </>
  );
}
