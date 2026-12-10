import React, { useEffect, useState } from 'react';

export default function VisuelProjet({ project, className = '', priority = false }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [project.image]);

  const alt = project.imageAlt || `Aperçu du projet ${project.name}`;

  if (!project.image || failed) {
    return (
      <div className={`${className} visuel-projet--vide`} role="img" aria-label={alt}>
        <span>{project.name}</span>
      </div>
    );
  }

  return (
    <div className={className}>
      <img
        src={project.image}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
