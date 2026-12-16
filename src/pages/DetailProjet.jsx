import React from 'react';
import { Link, useParams } from 'react-router-dom';

import Revele from '../components/Revele';
import Seo from '../components/MetadonneesSeo';
import VisuelProjet from '../components/VisuelProjet';
import PageIntrouvable from './PageIntrouvable';
import { localiserProjet, useProjects } from '../data/projectStore';
import { useLangue } from '../providers/LangueProvider';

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
      image: project.image && !project.image.startsWith('data:')
        ? `${SITE_URL}${project.image}`
        : `${SITE_URL}/images/huriel-headshot.jpg`,
      creator: {
        '@type': 'Person',
        name: 'Huriel Nguimbi Nguimbi',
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
  const { langue, t } = useLangue();
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];

  if (!project) return <PageIntrouvable />;

  const localise = localiserProjet(project, langue);
  const suivant = projects.length > 1 ? localiserProjet(projects[(index + 1) % projects.length], langue) : null;
  const liens = localise.links.length > 0
    ? localise.links
    : localise.url
      ? [{ label: localise.url.replace(/^https?:\/\//, ''), href: localise.url }]
      : [];
  const brouillon = localise.category === 'cours' && !localise.image;

  return (
    <>
      <Seo
        title={localise.name}
        path={`/projets/${localise.slug}`}
        description={localise.headline || localise.preview}
        type="article"
        image={localise.image || '/images/huriel-headshot.jpg'}
        schemas={schemasPour(localise)}
      />

      <article className="projet">
        <Revele as="header" zone="entetes" className="projet-entete">
          <div className="conteneur">
            <Link className="lien-retour" to="/projets">{t.projet.retour}</Link>
            <p className="projet-meta">
              {t.categories[localise.category]} · {localise.kind} · {localise.year} · {localise.status}
            </p>
            <h1>{localise.name}</h1>
            <p className="projet-accroche">{localise.headline}</p>
          </div>
        </Revele>

        <Revele zone="fiches" className="conteneur projet-image-conteneur">
          <VisuelProjet project={localise} className="projet-image-principale" priority />
        </Revele>

        <Revele as="div" zone="fiches" className="conteneur projet-corps">
          <div className="projet-recit">
            {localise.intro && (
              <SectionProjet title={t.projet.contexte}>
                <p>{localise.intro}</p>
                {localise.challenge && <p className="projet-probleme">{localise.challenge}</p>}
              </SectionProjet>
            )}

            {localise.brief.length > 0 && (
              <SectionProjet title={t.projet.brief}>
                <ListeSimple items={localise.brief} />
              </SectionProjet>
            )}

            {(localise.approach || localise.build) && (
              <SectionProjet title={t.projet.construction}>
                {localise.approach && <p>{localise.approach}</p>}
                {localise.build && <p>{localise.build}</p>}
              </SectionProjet>
            )}

            {localise.learnings && (
              <SectionProjet title={t.projet.retiens}>
                <p>{localise.learnings}</p>
              </SectionProjet>
            )}

            {brouillon && (
              <p className="projet-note">{t.projet.brouillon}</p>
            )}
          </div>

          <aside className="projet-aside">
            {localise.roles.length > 0 && (
              <div className="projet-info">
                <h2>{t.projet.role}</h2>
                <p>{localise.roles.join(', ')}</p>
              </div>
            )}

            {localise.stack.length > 0 && (
              <div className="projet-info">
                <h2>{t.projet.outils}</h2>
                <p>{localise.stack.join(', ')}</p>
              </div>
            )}

            {localise.year && (
              <div className="projet-info">
                <h2>{t.projet.annee}</h2>
                <p>{localise.year}</p>
              </div>
            )}

            {liens.length > 0 && (
              <div className="projet-info">
                <h2>{t.projet.site}</h2>
                <div className="projet-liens">
                  {liens.map((link) => (
                    <a key={`${link.label}-${link.href}`} href={link.href} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <Link className="lien-texte" to="/contact">{t.actions.enParler}</Link>
          </aside>
        </Revele>

        {suivant && (
          <nav className="projet-suivant" aria-label={t.actions.projetSuivant}>
            <div className="conteneur">
              <span>{t.actions.projetSuivant}</span>
              <Link to={`/projets/${suivant.slug}`}>{suivant.name}</Link>
            </div>
          </nav>
        )}
      </article>
    </>
  );
}
