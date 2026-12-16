import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import { useLangue } from '../providers/LangueProvider';
import { useSite } from '../providers/SiteProvider';
import { navigation, profile, socialLinks } from '../data/contenu-site';

function Marque() {
  const { t } = useLangue();

  return (
    <Link
      className="marque"
      to="/"
      aria-label={`${profile.name}, ${t.actions.retourAccueil}`}
    >
      <span className="marque-sceau" aria-hidden="true">HN</span>
      <span className="marque-texte">
        <span className="marque-nom">Huriel</span>
        <span className="marque-nom">Nguimbi Nguimbi</span>
      </span>
    </Link>
  );
}

function NavigationPrincipale() {
  const { t } = useLangue();

  return (
    <nav className="navigation-principale" aria-label={t.actions.menu}>
      {navigation.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => (isActive ? 'navigation-lien navigation-lien--actif' : 'navigation-lien')}
        >
          {t.nav[item.id]}
        </NavLink>
      ))}
    </nav>
  );
}

function SelecteurLangue({ mobile = false }) {
  const { langue, langues, setLangue, t } = useLangue();

  return (
    <div
      className={`selecteur-langue${mobile ? ' selecteur-langue--mobile' : ''}`}
      role="group"
      aria-label={t.actions.changerLangue}
    >
      {langues.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          className={langue === code ? 'langue-bouton langue-bouton--actif' : 'langue-bouton'}
          aria-pressed={langue === code}
          title={t.langues[code]}
          onClick={() => setLangue(code)}
        >
          {code === 'hi' ? 'हिं' : code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function BoutonTheme({ mobile = false }) {
  const { theme, basculerTheme } = useSite();
  const { t } = useLangue();
  const versLeClair = theme === 'sombre';

  return (
    <button
      type="button"
      className={`bouton-theme${mobile ? ' bouton-theme--mobile' : ''}`}
      onClick={basculerTheme}
      aria-label={versLeClair ? t.actions.themeClair : t.actions.themeSombre}
      title={versLeClair ? t.actions.themeClair : t.actions.themeSombre}
    >
      {versLeClair ? t.actions.modeClair : t.actions.modeSombre}
    </button>
  );
}

function NavigationMobile({ open, onClose }) {
  const { t } = useLangue();

  if (!open) return null;

  return (
    <nav className="navigation-mobile" aria-label={t.actions.menu}>
      {navigation.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onClose}
          className={({ isActive }) => (isActive ? 'navigation-mobile-lien navigation-mobile-lien--actif' : 'navigation-mobile-lien')}
        >
          {t.nav[item.id]}
        </NavLink>
      ))}

      <div className="navigation-mobile-outils">
        <SelecteurLangue mobile />
        <BoutonTheme mobile />
      </div>

      <div className="navigation-mobile-pied">
        <a className="navigation-mobile-email" href={`mailto:${profile.email}`}>{profile.email}</a>
        <div className="navigation-mobile-reseaux">
          {socialLinks.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

function SiteFooter() {
  const { t } = useLangue();

  return (
    <footer className="pied-de-page">
      <div className="conteneur">
        <div className="pied-lab">
          <p className="pied-lab-titre">{t.footer.lab}</p>
          <p className="pied-accroche">{t.footer.contactQuestion}</p>
          <a className="pied-email" href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>

        <div className="pied-colonnes">
          <div className="pied-colonne">
            <p className="pied-titre">{t.footer.pages}</p>
            {navigation.map((item) => (
              <Link key={item.to} to={item.to}>{t.nav[item.id]}</Link>
            ))}
          </div>

          <div className="pied-colonne">
            <p className="pied-titre">{t.footer.reseaux}</p>
            {socialLinks.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            ))}
          </div>

          <div className="pied-colonne pied-colonne--note">
            <p>{t.footer.conception}</p>
            <p>{profile.city}</p>
          </div>
        </div>

        <div className="pied-bas">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>{t.footer.droits}</span>
          <div className="pied-legal">
            <Link to="/mentions-legales">{t.footer.mentions}</Link>
            <Link to="/confidentialite">{t.footer.confidentialite}</Link>
          </div>
        </div>

        <p className="pied-signature">{t.footer.signature}</p>
      </div>
    </footer>
  );
}

export default function MiseEnPage({ children }) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const location = useLocation();
  const { t } = useLangue();
  const { apparence } = useSite();

  useEffect(() => {
    setMenuOuvert(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOuvert) return undefined;
    const precedent = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = precedent;
    };
  }, [menuOuvert]);

  return (
    <div className={`site${apparence.animations.actif ? ' site--anime' : ''}`}>
      <a className="lien-evitement" href="#contenu">{t.actions.eviter}</a>

      <header className={`entete entete--${apparence.layout.entete}`}>
        <div className="entete-interieur">
          <Marque />
          <NavigationPrincipale />
          <div className="entete-outils">
            <SelecteurLangue />
            <BoutonTheme />
          </div>
          <button
            type="button"
            className="bouton-menu"
            aria-expanded={menuOuvert}
            aria-controls="navigation-mobile"
            onClick={() => setMenuOuvert((value) => !value)}
          >
            {menuOuvert ? t.actions.fermer : t.actions.menu}
          </button>
        </div>
      </header>

      <div id="navigation-mobile">
        <NavigationMobile open={menuOuvert} onClose={() => setMenuOuvert(false)} />
      </div>

      <main id="contenu">{children}</main>
      <SiteFooter />
    </div>
  );
}
