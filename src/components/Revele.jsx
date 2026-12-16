import React, { useEffect, useRef, useState } from 'react';

import { useSite } from '../providers/SiteProvider';

export default function Revele({
  zone = 'fiches',
  as: Balise = 'div',
  className = '',
  children,
  ...reste
}) {
  const { apparence } = useSite();
  const animation = apparence.animations.actif
    ? apparence.animations.zones[zone] || 'aucune'
    : 'aucune';
  const reference = useRef(null);
  const [visible, setVisible] = useState(animation === 'aucune');

  useEffect(() => {
    if (animation === 'aucune') {
      setVisible(true);
      return undefined;
    }

    const noeud = reference.current;
    if (!noeud) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return undefined;
    }

    setVisible(false);
    const observateur = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((entree) => entree.isIntersecting)) {
          setVisible(true);
          observateur.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );

    observateur.observe(noeud);
    return () => observateur.disconnect();
  }, [animation]);

  const classes = ['revele', `revele--${animation}`, visible ? 'est-visible' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <Balise
      ref={reference}
      className={classes}
      data-intensite={apparence.animations.intensite}
      {...reste}
    >
      {children}
    </Balise>
  );
}
