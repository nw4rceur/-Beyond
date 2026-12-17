import React from 'react';
import { Link } from 'react-router-dom';

import VisuelProjet from './VisuelProjet';

export default function CarteProjet({ project, t, heading = 'h3', priority = false, details = false }) {
  const Titre = heading;
  const url = `/projets/${project.slug}`;

  return (
    <article className="projet-vedette">
      <Link
        className="projet-vedette-image"
        to={url}
        aria-label={`${t.actions.lireProjet} : ${project.name}`}
      >
        <VisuelProjet project={project} priority={priority} />
      </Link>

      <div className="projet-vedette-texte">
        <p className="projet-meta">
          {project.kind} · {project.year} · {project.status}
        </p>
        <Titre>
          <Link to={url}>{project.name}</Link>
        </Titre>
        <p className="projet-accroche">{project.headline}</p>
        {details && project.preview && <p className="projet-resume">{project.preview}</p>}
        {project.stack.length > 0 && (
          <p className="projet-outils">{project.stack.join(', ')}</p>
        )}
        <Link className="lien-texte" to={url}>{t.actions.lireProjet}</Link>
      </div>
    </article>
  );
}
