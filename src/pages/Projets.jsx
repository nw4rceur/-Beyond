import React from 'react';
import { Link } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';
import VisuelProjet from '../components/VisuelProjet';
import { useProjects } from '../data/projectStore';

function ProjetLigne({ project, index }) {
  return (
    <article className={`projet-ligne${index % 2 === 1 ? ' projet-ligne--inverse' : ''}`}>
      <Link className="projet-ligne-image" to={`/projets/${project.slug}`} aria-label={`Voir le projet ${project.name}`}>
        <VisuelProjet project={project} priority={index === 0} />
      </Link>

      <div className="projet-ligne-texte">
        <p className="projet-meta">
          {project.kind} / {project.year} / {project.status}
        </p>
        <h2>
          <Link to={`/projets/${project.slug}`}>{project.name}</Link>
        </h2>
        <p className="projet-accroche">{project.headline}</p>
        <p>{project.preview || project.intro}</p>
        {project.stack.length > 0 && <p className="projet-outils">{project.stack.join(', ')}</p>}
        <Link className="lien-texte" to={`/projets/${project.slug}`}>Lire le projet</Link>
      </div>
    </article>
  );
}

export default function Projets() {
  const projects = useProjects();
  const personnels = projects.filter((project) => project.category === 'personnel');
  const enCours = projects.filter((project) => project.category === 'en-cours');

  return (
    <>
      <Seo
        title="Projets"
        path="/projets"
        description="Aracore et CRAPH.fr : des projets menés par Huriel Nguimbi autour du produit, du web et de l’électronique."
      />

      <section className="entete-page">
        <div className="conteneur">
          <h1>Projets</h1>
          <p>
            Des projets menés en dehors des cours. Aracore est une application pour les résidences étudiantes.
            CRAPH.fr est le site d’un centre de réadaptation et d’appareillage à Libreville.
          </p>
        </div>
      </section>

      <section className="section-liste-projets">
        <div className="conteneur">
          {personnels.length > 0 ? (
            personnels.map((project, index) => (
              <ProjetLigne key={project.slug} project={project} index={index} />
            ))
          ) : (
            <p className="texte-doux">Les projets sont en préparation.</p>
          )}
        </div>
      </section>

      <section className="section section-en-cours-page">
        <div className="conteneur">
          <div className="entete-section entete-section--serre">
            <h2>En cours</h2>
            <p>
              Les projets académiques sont en préparation. Ils seront ajoutés ici quand ils seront assez avancés pour être présentés.
            </p>
          </div>

          {enCours.length > 0 ? (
            <div className="projets-en-cours">
              {enCours.map((project, index) => (
                <ProjetLigne key={project.slug} project={project} index={index} />
              ))}
            </div>
          ) : (
            <p className="texte-doux">Cette rubrique sera complétée plus tard.</p>
          )}
        </div>
      </section>
    </>
  );
}
