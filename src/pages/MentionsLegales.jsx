import React from 'react';

import Seo from '../components/MetadonneesSeo';
import { profile } from '../data/contenu-site';

export function Legal() {
  return (
    <>
      <Seo
        title="Mentions légales"
        path="/mentions-legales"
        description="Mentions légales du site Beyond31, portfolio de Huriel Nguimbi."
      />

      <section className="page-texte">
        <div className="conteneur page-texte-contenu">
          <h1>Mentions légales</h1>

          <h2>Éditeur</h2>
          <p>
            Beyond31 est édité par <strong>{profile.name}</strong>, à Poitiers, France.
          </p>
          <p>
            Contact : <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>

          <h2>Responsable de publication</h2>
          <p>{profile.name}.</p>

          <h2>Hébergement</h2>
          <p>
            Le site est hébergé par Netlify, Inc., 512 2nd Street, Suite 300, San Francisco, CA 94107, États-Unis.
          </p>

          <h2>Propriété intellectuelle</h2>
          <p>
            Sauf mention contraire, les contenus et créations originales présentés sur Beyond31 sont protégés.
            Les marques, logos et contenus de tiers restent la propriété de leurs titulaires.
          </p>
        </div>
      </section>
    </>
  );
}

export function Privacy() {
  return (
    <>
      <Seo
        title="Confidentialité"
        path="/confidentialite"
        description="Politique de confidentialité du site Beyond31."
      />

      <section className="page-texte">
        <div className="conteneur page-texte-contenu">
          <h1>Confidentialité</h1>
          <p>
            Beyond31 est un site de présentation. Il ne demande pas de compte et n’utilise pas de formulaire de contact.
          </p>

          <h2>Données personnelles</h2>
          <p>
            Les liens vers l’email, le téléphone ou les réseaux sociaux ouvrent les services concernés, qui appliquent
            leurs propres conditions.
          </p>

          <h2>Mesure d’audience</h2>
          <p>
            Aucun outil d’analyse nécessitant un consentement n’est utilisé sur le site.
          </p>

          <h2>Stockage local</h2>
          <p>
            La page Atelier utilise le stockage local du navigateur pour conserver les modifications de projets et,
            si vous le demandez, un jeton GitHub. Ces données restent sur votre appareil et ne sont pas envoyées au site.
          </p>

          <h2>Sécurité</h2>
          <p>
            Le site applique des en-têtes de sécurité côté hébergement et limite les ressources externes autorisées.
          </p>
        </div>
      </section>
    </>
  );
}
