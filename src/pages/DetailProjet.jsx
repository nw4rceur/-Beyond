import React from 'react';
import { Link, useParams } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';
import VisuelProjet from '../components/VisuelProjet';
import PageIntrouvable from './PageIntrouvable';
import { useProjects } from '../data/projectStore';

const SITE_URL = 'https://beyond31.online';

function schemasPour(project) {
  const path = `/projets/${project.slug}`;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.name,
      description: project.headline || project.preview,
      url: `${SITE_URL}${path}`,
      image: project.image ? `${SITE_URL}${project.image}` : `${SITE_URL}/images/huriel-headshot.jpg`,
      creator: {
        '@type': 'Person',
        name: 'Huriel Nguimbi',
        url: `${SITE_URL}/a-propos`,
      },
    },
  ];
}

function ListeSimple({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <ul className="liste-simple">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

function SectionProjet({ title, children }) {
  return (
    <section className="projet-section">
      <h2>{title}</h2>
      <div className="projet-section-contenu">{children}</div>
    </section>
  );
}

export default function DetailProjet() {
  const { slug } = useParams();
  const projects = useProjects();
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];

  if (!project) return <PageIntrouvable />;

  const suivant = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  const liens = project.links.length > 0
    ? project.links
    : project.url
      ? [{ label: `Voir ${project.name}`, href: project.url }]
      : [];

  return (
    <>
      <Seo
        title={project.name}
        path={`/projets/${project.slug}`}
        description={project.headline || project.preview}
        type="article"
        image={project.image || '/images/huriel-headshot.jpg'}
        schemas={schemasPour(project)}
      />

      <article className="projet">
        <header className="projet-entete">
          <div className="conteneur">
            <Link className="lien-retour" to="/projets">Tous les projets</Link>
            <p className="projet-meta">
              {project.kind} / {project.year} / {project.status}
            </p>
            <h1>{project.name}</h1>
            <p className="projet-accroche">{project.headline}</p>

            <div className="projet-infos">
              {project.roles.length > 0 && (
                <div>
                  <span>Rôle</span>
                  <p>{project.roles.join(', ')}</p>
                </div>
              )}
              {project.stack.length > 0 && (
                <div>
                  <span>Outils</span>
                  <p>{project.stack.join(', ')}</p>
                </div>
              )}
              {project.url && (
                <div>
                  <span>Site</span>
                  <p>
                    <a href={project.url} target="_blank" rel="noopener noreferrer">
                      {project.url.replace(/^https?:\/\//, '')}
                    </a>
                  </p>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="conteneur">
          <VisuelProjet project={project} className="projet-image-principale" priority />
        </div>

        <div className="conteneur projet-corps">
          {project.intro && (
            <SectionProjet title="Le contexte">
              <p>{project.intro}</p>
              {project.challenge && <p className="projet-probleme">{project.challenge}</p>}
            </SectionProjet>
          )}

          {project.brief.length > 0 && (
            <SectionProjet title="Ce que le projet devait faire">
              <ListeSimple items={project.brief} />
            </SectionProjet>
          )}

          {(project.approach || project.build) && (
            <SectionProjet title="La construction">
              {project.approach && <p>{project.approach}</p>}
              {project.build && <p>{project.build}</p>}
            </SectionProjet>
          )}

          {project.learnings && (
            <SectionProjet title="Ce que j’en retiens">
              <p>{project.learnings}</p>
            </SectionProjet>
          )}

          {liens.length > 0 && (
            <SectionProjet title="Voir le projet">
              <div className="projet-liens">
                {liens.map((link) => (
                  <a key={`${link.label}-${link.href}`} href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                ))}
                <Link to="/contact">En parler</Link>
              </div>
            </SectionProjet>
          )}
        </div>

        {suivant && (
          <nav className="projet-suivant" aria-label="Projet suivant">
            <div className="conteneur">
              <span>Projet suivant</span>
              <Link to={`/projets/${suivant.slug}`}>{suivant.name}</Link>
            </div>
          </nav>
        )}
      </article>
    </>
  );
}
