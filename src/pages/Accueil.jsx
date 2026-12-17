import React from 'react';
import { Link } from 'react-router-dom';

import CarteProjet from '../components/CarteProjet';
import ImageCadre from '../components/ImageCadre';
import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import { profile, socialLinks } from '../data/contenu-site';
import { localiserProjet, useProjects } from '../data/projectStore';
import { useLangue } from '../providers/LangueProvider';
import { useSite } from '../providers/SiteProvider';

function SectionProjets({ projects, t }) {
  const vedettes = projects.filter((project) => project.category === 'personnel').slice(0, 2);

  return (
    <Revele as="section" zone="projets" className="section section-projets" id="projets">
      <div className="conteneur">
        <div className="entete-section">
          <h2>{t.home.projetsTitre}</h2>
          <p>{t.home.projetsIntro}</p>
        </div>

        {vedettes.length > 0 ? (
          <div className="projets-vedettes">
            {vedettes.map((project, index) => (
              <CarteProjet key={project.slug} project={project} t={t} priority={index === 0} />
            ))}
          </div>
        ) : (
          <div className="projects-in-progress">
            <h2>{t.home.coursTitre}</h2>
          </div>
        )}

        {vedettes.length > 0 && (
          <Link className="lien-discret" to="/projets">{t.home.projetsLien}</Link>
        )}
      </div>
    </Revele>
  );
}

function SectionCompetences({ t }) {
  const groupes = ['web', 'applications', 'electronique', 'interface']
    .map((id) => ({ id, ...t.competencesPage.groupes[id] }))
    .filter((groupe) => groupe.titre);

  return (
    <Revele as="section" zone="competences" className="section section-competences" id="competences">
      <div className="conteneur">
        <div className="entete-section">
          <h2>{t.home.competencesTitre}</h2>
          <p>{t.home.competencesIntro}</p>
        </div>

        <div className="competences-grille">
          {groupes.map((groupe) => (
            <article className="competence-item" key={groupe.id}>
              <h3>{groupe.titre}</h3>
              <p>{groupe.description}</p>
              <p className="competence-outils">{groupe.outils.join(', ')}</p>
            </article>
          ))}
        </div>

        <Link className="lien-discret" to="/expertise">{t.home.competencesLien}</Link>
      </div>
    </Revele>
  );
}

function SectionParcours({ t }) {
  return (
    <Revele as="section" zone="parcours" className="section section-parcours" id="parcours">
      <div className="conteneur parcours-grille">
        <div className="parcours-image">
          <ImageCadre
            src="/images/boxe-wide.jpg"
            alt={t.home.parcoursLegende}
            cadrage="libre"
            legende={t.home.parcoursLegende}
          />
        </div>

        <div className="parcours-texte">
          <h2>{t.home.parcoursTitre}</h2>
          <p>{t.home.parcoursTexte}</p>
          <Link className="lien-texte" to="/a-propos">{t.home.parcoursLien}</Link>
        </div>
      </div>
    </Revele>
  );
}

function SectionContact({ t }) {
  return (
    <Revele as="section" zone="contact" className="section section-contact-accueil" id="contact">
      <div className="conteneur contact-accueil">
        <div>
          <h2>{t.home.contactTitre}</h2>
          <p>{t.home.contactTexte}</p>
        </div>
        <a className="lien-contact" href={`mailto:${profile.email}`}>{profile.email}</a>
      </div>
    </Revele>
  );
}

function TitreSurligne({ texte }) {
  if (!texte) return null;

  return (
    <>
      {texte.split(/(\*[^*]+\*)/g).map((morceau, index) => {
        if (morceau.startsWith('*') && morceau.endsWith('*')) {
          return <span className="surligne" key={index}>{morceau.slice(1, -1)}</span>;
        }

        return <React.Fragment key={index}>{morceau}</React.Fragment>;
      })}
    </>
  );
}

function Hero({ t, layout }) {
  return (
    <Revele as="section" zone="hero" className={`hero hero--${layout}`}>
      <div className="conteneur hero-interieur">
        <div className="hero-texte">
          <p className="hero-nom"><span className="hero-etiquette">{t.home.portfolioLabel}</span></p>
          <h1 className="hero-titre"><TitreSurligne texte={t.home.titre} /></h1>
          <p className="hero-intro">{t.home.intro}</p>

          <div className="hero-actions">
            <Link className="bouton" to="/projets">{t.actions.voirProjets}</Link>
          </div>
        </div>
      </div>
    </Revele>
  );
}

const SECTIONS = {
  hero: Hero,
  projets: SectionProjets,
  competences: SectionCompetences,
  parcours: SectionParcours,
  contact: SectionContact,
};

export default function Accueil() {
  const projects = useProjects();
  const { langue, t } = useLangue();
  const { apparence } = useSite();
  const projectsLocalises = projects.map((project) => localiserProjet(project, langue));
  const sections = apparence.sectionsAccueil.filter((section) => section.visible);

  return (
    <>
      <Seo
        title={t.home.portfolioLabel}
        description={t.meta.descriptionDefaut}
        schemas={[
          {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: profile.name,
            url: 'https://beyond31.online',
            jobTitle: t.meta.role,
            sameAs: socialLinks.map((link) => link.href),
          },
        ]}
      />

      {sections.map((section) => {
        const Composant = SECTIONS[section.id];
        if (!Composant) return null;

        if (section.id === 'hero') {
          return <Composant key={section.id} t={t} layout={apparence.layout.accueil} />;
        }

        if (section.id === 'projets') {
          return <Composant key={section.id} t={t} projects={projectsLocalises} />;
        }

        return <Composant key={section.id} t={t} />;
      })}
    </>
  );
}
