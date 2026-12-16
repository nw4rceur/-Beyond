import React from 'react';
import { Link } from 'react-router-dom';

import ImageCadre from '../components/ImageCadre';
import Seo from '../components/MetadonneesSeo';
import Revele from '../components/Revele';
import VisuelProjet from '../components/VisuelProjet';
import { localiserProjet, useProjects } from '../data/projectStore';
import { profile, socialLinks } from '../data/contenu-site';
import { useLangue } from '../providers/LangueProvider';
import { useSite } from '../providers/SiteProvider';

function ProjetVedette({ project, inverse = false, t }) {
  return (
    <article className={`projet-vedette${inverse ? ' projet-vedette--inverse' : ''}`}>
      <Link
        className="projet-vedette-image"
        to={`/projets/${project.slug}`}
        aria-label={`${t.actions.lireProjet} : ${project.name}`}
      >
        <VisuelProjet project={project} />
      </Link>

      <div className="projet-vedette-texte">
        <p className="projet-meta">
          {project.kind} · {project.year} · {project.status}
        </p>
        <h3>
          <Link to={`/projets/${project.slug}`}>{project.name}</Link>
        </h3>
        <p className="projet-accroche">{project.headline}</p>
        {project.stack.length > 0 && (
          <p className="projet-outils">{project.stack.join(', ')}</p>
        )}
        <Link className="lien-texte" to={`/projets/${project.slug}`}>{t.actions.lireProjet}</Link>
      </div>
    </article>
  );
}

function SectionProjets({ projects, t }) {
  const vedettes = projects.filter((project) => project.category === 'personnel').slice(0, 3);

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
              <ProjetVedette key={project.slug} project={project} inverse={index % 2 === 1} t={t} />
            ))}
          </div>
        ) : (
          <p className="texte-doux">{t.projetsPage.vide}</p>
        )}

        <Link className="lien-discret" to="/projets">{t.home.projetsLien}</Link>
      </div>
    </Revele>
  );
}

function SectionCours({ projects, t }) {
  const cours = projects.filter((project) => project.category === 'cours');

  return (
    <Revele as="section" zone="cours" className="section section-cours" id="cours">
      <div className="conteneur">
        <div className="entete-section">
          <h2>{t.home.coursTitre}</h2>
          <p>{t.home.coursIntro}</p>
        </div>

        {cours.length > 0 ? (
          <ul className="cours-liste">
            {cours.map((project) => (
              <li key={project.slug}>
                <Link to={`/projets/${project.slug}`} className="cours-ligne">
                  <span className="cours-nom">{project.name}</span>
                  <span className="cours-detail">{project.kind} · {project.year}</span>
                  <span className="cours-statut">{project.status}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="texte-doux">{t.projetsPage.vide}</p>
        )}

        <Link className="lien-discret" to="/projets">{t.home.coursLien}</Link>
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
    <>
      <Revele as="section" zone="hero" className={`hero hero--${layout}`}>
        <div className="conteneur hero-interieur">
          <div className="hero-texte">
            <p className="hero-nom">
              <span className="hero-etiquette">{t.home.portfolioLabel}</span>
              <span className="hero-nom-texte">{t.home.nom}</span>
            </p>
            <h1 className="hero-titre"><TitreSurligne texte={t.home.titre} /></h1>
            <p className="hero-intro">{t.home.intro}</p>

            <div className="hero-actions">
              <Link className="bouton" to="/projets">{t.actions.voirProjets}</Link>
              <Link className="bouton bouton--secondaire" to="/contact">{t.actions.meContacter}</Link>
            </div>
          </div>

          <aside className="hero-fiche" aria-label={t.home.ficheTitre}>
            <div className="hero-fiche-entete">
              <span>{t.home.ficheTitre}</span>
              <span className="hero-fiche-annee">{new Date().getFullYear()}</span>
            </div>

            <ul className="hero-fiche-liste">
              {t.home.statuts.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <div className="hero-fiche-pied">
              <span>{t.home.notePhoto}</span>
              <Link to="/contact">{t.actions.meContacter}</Link>
            </div>
          </aside>
        </div>
      </Revele>

      <div className="hero-bandeau" aria-hidden="true">
        <div className="conteneur hero-bandeau-interieur">
          {t.home.bandeau.map((item) => <span key={item}>{item}</span>)}
        </div>
      </div>
    </>
  );
}

const SECTIONS = {
  hero: Hero,
  projets: SectionProjets,
  cours: SectionCours,
  competences: SectionCompetences,
  parcours: SectionParcours,
  contact: SectionContact,
};

export default function Accueil() {
  const projects = useProjects();
  const { langue, t } = useLangue();
  const { apparence } = useSite();
  const projetsLocalises = projects.map((project) => localiserProjet(project, langue));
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
            image: `https://beyond31.online${profile.photo}`,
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

        return <Composant key={section.id} t={t} projects={projetsLocalises} />;
      })}
    </>
  );
}
