import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import VisuelProjet from '../components/VisuelProjet';
import { localiserProjet, useProjects } from '../data/projectStore';
import { useLangue } from '../providers/LangueProvider';
import { useSite } from '../providers/SiteProvider';

function CarteProjet({ project, index, layout, t }) {
  return (
    <Revele
      as="article"
      zone="listes"
      className={`projet-carte projet-carte--${layout}${layout === 'lignes' && index % 2 === 1 ? ' projet-carte--inverse' : ''}`}
      style={{ '--index': Math.min(index, 5) }}
    >
      <Link
        className="projet-carte-image"
        to={`/projets/${project.slug}`}
        aria-label={`${t.actions.lireProjet} : ${project.name}`}
      >
        <VisuelProjet project={project} priority={index === 0} />
      </Link>

      <div className="projet-carte-texte">
        <p className="projet-meta">
          {project.kind} · {project.year} · {project.status}
        </p>
        <h2>
          <Link to={`/projets/${project.slug}`}>{project.name}</Link>
        </h2>
        <p className="projet-accroche">{project.headline}</p>
        <p className="projet-resume">{project.preview || project.intro}</p>
        {project.stack.length > 0 && <p className="projet-outils">{project.stack.join(', ')}</p>}
        <Link className="lien-texte" to={`/projets/${project.slug}`}>{t.actions.lireProjet}</Link>
      </div>
    </Revele>
  );
}

function GroupeProjets({ titre, intro, projects, layout, t, commence = 0 }) {
  if (projects.length === 0) return null;

  return (
    <section className="groupe-projets">
      <div className="entete-section entete-section--serre">
        <h2>{titre}</h2>
        {intro && <p>{intro}</p>}
      </div>

      <div className={`liste-projets liste-projets--${layout}`}>
        {projects.map((project, index) => (
          <CarteProjet
            key={project.slug}
            project={project}
            index={commence + index}
            layout={layout}
            t={t}
          />
        ))}
      </div>
    </section>
  );
}

export default function Projets() {
  const projects = useProjects();
  const { langue, t } = useLangue();
  const { apparence } = useSite();
  const [filtre, setFiltre] = useState('tous');

  const localises = useMemo(
    () => projects.map((project) => localiserProjet(project, langue)),
    [projects, langue]
  );
  const personnels = localises.filter((project) => project.category === 'personnel');
  const cours = localises.filter((project) => project.category === 'cours');
  const affiches = filtre === 'tous'
    ? localises
    : localises.filter((project) => project.category === filtre);

  const filtres = [
    { id: 'tous', label: t.projetsPage.tous },
    { id: 'personnel', label: t.projetsPage.personnels },
    { id: 'cours', label: t.projetsPage.cours },
  ];

  return (
    <>
      <Seo
        title={t.projetsPage.seoTitre}
        path="/projets"
        description={t.projetsPage.seoDescription}
      />

      <Revele as="section" zone="entetes" className="entete-page">
        <div className="conteneur">
          <h1>{t.projetsPage.titre}</h1>
          <p>{t.projetsPage.intro}</p>
        </div>
      </Revele>

      <div className="conteneur">
        <div className="filtres-projets" role="group" aria-label={t.projetsPage.titre}>
          {filtres.map((item) => (
            <button
              key={item.id}
              type="button"
              className={filtre === item.id ? 'filtre-projet filtre-projet--actif' : 'filtre-projet'}
              aria-pressed={filtre === item.id}
              onClick={() => setFiltre(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <Revele as="section" zone="listes" className="section-liste-projets">
        <div className="conteneur">
          {affiches.length === 0 && <p className="texte-doux">{t.projetsPage.aucunFiltre}</p>}

          {filtre === 'tous' && (
            <>
              <GroupeProjets
                titre={t.projetsPage.titrePersonnels}
                intro={t.projetsPage.introPersonnels}
                projects={personnels}
                layout={apparence.layout.projets}
                t={t}
              />
              <GroupeProjets
                titre={t.projetsPage.titreCours}
                intro={t.projetsPage.introCours}
                projects={cours}
                layout={apparence.layout.projets}
                t={t}
                commence={personnels.length}
              />
            </>
          )}

          {filtre !== 'tous' && (
            <div className={`liste-projets liste-projets--${apparence.layout.projets}`}>
              {affiches.map((project, index) => (
                <CarteProjet
                  key={project.slug}
                  project={project}
                  index={index}
                  layout={apparence.layout.projets}
                  t={t}
                />
              ))}
            </div>
          )}
        </div>
      </Revele>
    </>
  );
}
