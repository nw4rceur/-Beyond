import React from 'react';
import { Link } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';
import { aboutRows, profile, socialLinks } from '../data/contenu-site';

export default function APropos() {
  return (
    <>
      <Seo
        title="À propos"
        path="/a-propos"
        description="Parcours de Huriel Nguimbi : élève en BUT GEII à Poitiers, boxeur à temps partiel et étudiant entrepreneur (SNEE) avec Aracore."
        image={profile.photo}
        schemas={[
          {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: profile.name,
            url: 'https://beyond31.online/a-propos',
            image: `https://beyond31.online${profile.photo}`,
            jobTitle: 'Élève en BUT Génie électrique et informatique industrielle',
            sameAs: socialLinks.map((link) => link.href),
          },
        ]}
      />

      <section className="apropos-entete">
        <div className="conteneur apropos-grille">
          <figure className="apropos-portrait">
            <img src={profile.photo} alt={profile.photoAlt} />
          </figure>

          <div className="apropos-texte">
            <h1>Huriel Nguimbi</h1>
            <p className="apropos-intro">
              Élève en BUT Génie électrique et informatique industrielle à Poitiers.
              Je construis des projets numériques à côté de mes études, je boxe à temps partiel et je développe Aracore
              avec le statut national étudiant-entrepreneur.
            </p>
            <p>
              J’aime les projets qui partent d’un besoin concret : une laverie étudiante, un centre de réadaptation qui doit
              mieux présenter ses services, une carte électronique à concevoir. C’est dans ces situations que j’apprends le plus.
            </p>

            <div className="apropos-liens">
              {socialLinks.map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-parcours-page">
        <div className="conteneur">
          <h2>Mon parcours</h2>
          <div className="parcours-liste">
            {aboutRows.map((row) => (
              <div className="parcours-ligne" key={row.label}>
                <span>{row.label}</span>
                <div>
                  <p>{row.text}</p>
                  {row.label === 'Engagement' && (
                    <Link className="lien-texte" to="/projets/craph">Voir le projet CRAPH.fr</Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-boxe">
        <div className="conteneur boxe-grille">
          <figure className="boxe-photo">
            <img
              src="/images/boxe-vertical.jpg"
              alt="Combat de boxe lors de la Nuit de la boxe universitaire à Poitiers"
              loading="lazy"
            />
          </figure>

          <div className="boxe-texte">
            <h2>La boxe</h2>
            <p>
              La boxe occupe une place à part dans mon quotidien. C’est un cadre très différent des projets numériques :
              il faut répéter, s’adapter et rester lucide quand le rythme monte.
            </p>
            <p>
              J’ai participé à la Nuit de la boxe universitaire 2025-2026 à Poitiers et terminé à la deuxième place.
            </p>
            <Link className="lien-texte" to="/contact">Me contacter</Link>
          </div>
        </div>
      </section>
    </>
  );
}
