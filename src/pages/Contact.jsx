import React from 'react';

import Seo from '../components/MetadonneesSeo';
import { profile, socialLinks } from '../data/contenu-site';

export default function Contact() {
  return (
    <>
      <Seo
        title="Contact"
        path="/contact"
        description="Contacter Huriel Nguimbi pour parler d’un projet, d’une collaboration ou d’une question autour du web, des applications et de l’électronique."
      />

      <section className="contact-page">
        <div className="conteneur contact-grille">
          <div className="contact-texte">
            <h1>Me contacter</h1>
            <p>
              Pour parler d’un projet, d’une collaboration ou d’une question.
              Écrivez-moi directement, je réponds dès que possible.
            </p>
          </div>

          <div className="contact-coordonnees">
            <a className="contact-principal" href={`mailto:${profile.email}`}>{profile.email}</a>

            <div className="contact-liens">
              <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
              {socialLinks.map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
            </div>

            <p className="contact-note">
              Je lis mes messages plusieurs fois par semaine. Pour une demande urgente, le téléphone reste le plus direct.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
