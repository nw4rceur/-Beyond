import React from 'react';
import { Link } from 'react-router-dom';

import ImageCadre from '../components/ImageCadre';
import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import { profile, socialLinks } from '../data/contenu-site';
import { useLangue } from '../providers/LangueProvider';

export default function APropos() {
  const { t } = useLangue();
  const lignes = Object.values(t.aproposPage.lignes);

  return (
    <>
      <Seo
        title={t.aproposPage.seoTitre}
        path="/a-propos"
        description={t.aproposPage.seoDescription}
        image={profile.photo}
        schemas={[
          {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: profile.name,
            url: 'https://beyond31.online/a-propos',
            image: `https://beyond31.online${profile.photo}`,
            jobTitle: t.meta.role,
            sameAs: socialLinks.map((link) => link.href),
          },
        ]}
      />

      <Revele as="section" zone="entetes" className="apropos-entete">
        <div className="conteneur apropos-grille">
          <div className="apropos-portrait">
            <ImageCadre
              src={profile.photo}
              alt={profile.photoAlt}
              cadrage="portrait"
              priority
              legende={t.aproposPage.photoLegende}
            />
          </div>

          <div className="apropos-texte">
            <h1>{t.aproposPage.titre}</h1>
            <p>{t.aproposPage.intro1}</p>
            <p>{t.aproposPage.intro2}</p>
            <div className="apropos-actions">
              <Link className="bouton" to="/contact">{t.aproposPage.contactLien}</Link>
            </div>
          </div>
        </div>
      </Revele>

      <Revele as="section" zone="fiches" className="section section-parcours-page">
        <div className="conteneur">
          <h2>{t.aproposPage.parcoursTitre}</h2>
          <dl className="parcours-lignes">
            {lignes.map((ligne) => (
              <div className="parcours-ligne" key={ligne.label}>
                <dt>{ligne.label}</dt>
                <dd>{ligne.texte}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Revele>

      <Revele as="section" zone="competences" className="section section-boxe">
        <div className="conteneur boxe-grille">
          <div className="boxe-image">
            <ImageCadre
              src="/images/boxe-vertical.jpg"
              alt={t.aproposPage.boxeLegende}
              cadrage="portrait"
              legende={t.aproposPage.boxeLegende}
            />
          </div>

          <div className="boxe-texte">
            <h2>{t.aproposPage.boxeTitre}</h2>
            <p>{t.aproposPage.boxeP1}</p>
            <p>{t.aproposPage.boxeP2}</p>
          </div>
        </div>
      </Revele>

      <Revele as="section" zone="fiches" className="section section-galerie-boxe">
        <div className="conteneur">
          <div className="entete-section entete-section--serre">
            <h2>{t.aproposPage.boxeGalerieTitre}</h2>
          </div>
          <div className="galerie-boxe">
            {[
              ['boxe-activity.jpg', 'paysage'],
              ['boxe-41.jpg', 'portrait'],
              ['boxe-62.jpg', 'paysage'],
              ['boxe-64.jpg', 'paysage'],
              ['boxe-65.jpg', 'portrait'],
              ['boxe-94.jpg', 'paysage'],
          ].map(([image, format]) => (
            <figure className={`galerie-boxe-image galerie-boxe-image--${format}`} key={image}>
              <img
                src={`/images/about/${image}`}
                alt={t.aproposPage.boxeGalerieAlt}
                loading="lazy"
              />
              </figure>
            ))}
          </div>
        </div>
      </Revele>
    </>
  );
}
