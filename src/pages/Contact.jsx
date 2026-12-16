import React from 'react';

import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import { profile, socialLinks } from '../data/contenu-site';
import { useLangue } from '../providers/LangueProvider';

export default function Contact() {
  const { t } = useLangue();

  return (
    <>
      <Seo
        title={t.contactPage.seoTitre}
        path="/contact"
        description={t.contactPage.seoDescription}
      />

      <Revele as="section" zone="entetes" className="contact-page">
        <div className="conteneur contact-grille">
          <div className="contact-texte">
            <h1>{t.contactPage.titre}</h1>
            <p>{t.contactPage.intro}</p>
            <p className="contact-note">{t.contactPage.note}</p>
          </div>

          <div className="contact-coordonnees">
            <div className="contact-bloc">
              <h2>{t.contactPage.emailTitre}</h2>
              <a className="contact-principal" href={`mailto:${profile.email}`}>{profile.email}</a>
            </div>

            <div className="contact-bloc">
              <h2>{t.contactPage.telephoneTitre}</h2>
              <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
            </div>

            <div className="contact-bloc">
              <h2>{t.contactPage.reseauxTitre}</h2>
              <div className="contact-liens">
                {socialLinks.map((link) => (
                  <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Revele>
    </>
  );
}
