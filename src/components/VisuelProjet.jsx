import React, { useEffect, useState } from 'react';

import { useSite } from '../providers/SiteProvider';

export default function VisuelProjet({ project, className = '', priority = false }) {
  const [failed, setFailed] = useState(false);
  const { apparence } = useSite();

  useEffect(() => {
    setFailed(false);
  }, [project.image]);

  const alt = project.imageAlt || `Aperçu du projet ${project.name}`;
  const forme = project.forme && project.forme !== 'auto' ? project.forme : apparence.images.forme;
  const cadrage = project.cadrage && project.cadrage !== 'auto' ? project.cadrage : apparence.images.cadrage;
  const ajustement = project.ajustement && project.ajustement !== 'auto'
    ? project.ajustement
    : apparence.images.ajustement;
  const teinte = project.teinte && project.teinte !== 'auto' ? project.teinte : apparence.images.teinte;

  const attributs = {
    'data-forme': forme,
    'data-cadrage': cadrage,
    'data-ajustement': ajustement,
    'data-teinte': teinte,
  };

  if (!project.image || failed) {
    return (
      <div
        className={`visuel-projet visuel-projet--vide ${className}`.trim()}
        role="img"
        aria-label={alt}
        {...attributs}
      >
        <span className="visuel-vide-categorie">{project.kind || 'Projet'}</span>
        <span className="visuel-vide-nom">{project.name}</span>
        <span className="visuel-vide-annee">{project.year}</span>
      </div>
    );
  }

  return (
    <div className={`visuel-projet ${className}`.trim()} {...attributs}>
      <img
        src={project.image}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
