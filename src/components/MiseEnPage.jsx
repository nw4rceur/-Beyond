import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import { navigation, profile, socialLinks } from '../data/contenu-site';

function Marque() {
  return (
    <Link className="marque" to="/" aria-label="Beyond31, retour à l’accueil">
      <span className="marque-nom">Beyond31</span>
      <span className="marque-detail">Huriel Nguimbi</span>
    </Link>
  );
}

function NavigationPrincipale() {
  return (
    <nav className="navigation-principale" aria-label="Navigation principale">
      {navigation.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => (isActive ? 'navigation-lien navigation-lien--actif' : 'navigation-lien')}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

function NavigationMobile({ open, onClose }) {
  if (!open) return null;

  return (
    <nav className="navigation-mobile" aria-label="Navigation mobile">
      {navigation.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onClose}
          className={({ isActive }) => (isActive ? 'navigation-mobile-lien navigation-mobile-lien--actif' : 'navigation-mobile-lien')}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

function SiteFooter() {
  return (
    <footer className="pied-de-page">
      <div className="conteneur">
        <div className="pied-haut">
          <div className="pied-contact">
            <p className="pied-accroche">Un projet, une question ou une idée à discuter ?</p>
            <a className="pied-email" href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>

          <div className="pied-colonnes">
            <div>
              <p className="pied-titre">Pages</p>
              <Link to="/projets">Projets</Link>
              <Link to="/expertise">Compétences</Link>
              <Link to="/a-propos">À propos</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <div>
              <p className="pied-titre">Réseaux</p>
              {socialLinks.map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pied-bas">
          <span>© {new Date().getFullYear()} Huriel Nguimbi</span>
          <span>{profile.city}</span>
          <div className="pied-legal">
            <Link to="/mentions-legales">Mentions légales</Link>
            <Link to="/confidentialite">Confidentialité</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function MiseEnPage({ children }) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOuvert(false);
  }, [location.pathname]);

  return (
    <div className="site">
      <a className="lien-evitement" href="#contenu">Aller au contenu</a>

      <header className="entete">
        <div className="entete-interieur">
          <Marque />
          <NavigationPrincipale />
          <button
            type="button"
            className="bouton-menu"
            aria-expanded={menuOuvert}
            aria-controls="navigation-mobile"
            onClick={() => setMenuOuvert((value) => !value)}
          >
            {menuOuvert ? 'Fermer' : 'Menu'}
          </button>
        </div>
        <div id="navigation-mobile">
          <NavigationMobile open={menuOuvert} onClose={() => setMenuOuvert(false)} />
        </div>
      </header>

      <main id="contenu">{children}</main>
      <SiteFooter />
    </div>
  );
}
