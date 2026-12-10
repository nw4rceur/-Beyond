import React from 'react';
import { Link } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';

export default function PageIntrouvable() {
  return (
    <>
      <Seo title="Page introuvable" path="/404" noIndex />
      <section className="page-introuvable">
        <div className="conteneur">
          <p className="page-introuvable-code">Erreur 404</p>
          <h1>Cette page n’existe pas.</h1>
          <p>Le lien a peut-être changé. Vous pouvez revenir à l’accueil ou consulter les projets.</p>
          <div className="page-introuvable-liens">
            <Link className="bouton" to="/">Retour à l’accueil</Link>
            <Link className="bouton bouton--secondaire" to="/projets">Voir les projets</Link>
          </div>
        </div>
      </section>
    </>
  );
}
