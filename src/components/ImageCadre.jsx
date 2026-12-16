import React from 'react';

import { useSite } from '../providers/SiteProvider';

export default function ImageCadre({
  src,
  alt,
  legende,
  cadrage = 'portrait',
  priority = false,
  className = '',
}) {
  const { apparence } = useSite();
  const forme = apparence.images.forme;
  const teinte = apparence.images.teinte;
  const ajustement = apparence.images.ajustement;

  return (
    <figure className={`image-cadre ${className}`.trim()}>
      <div
        className="image-cadre-interieur"
        data-forme={forme}
        data-cadrage={cadrage}
        data-ajustement={ajustement}
        data-teinte={teinte}
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
        />
      </div>
      {legende && <figcaption className="image-legende">{legende}</figcaption>}
    </figure>
  );
}
