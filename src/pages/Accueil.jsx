import React from 'react';
import { Link } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';
import VisuelProjet from '../components/VisuelProjet';
import { useProjects } from '../data/projectStore';
import { profile, skillGroups, status } from '../data/contenu-site';

function ProjetVedette({ project, inverse = false }) {
  return (
    <article className={`projet-vedette${inverse ? ' projet-vedette--inverse' : ''}`}>
      <Link className="projet-vedette-image" to={`/projets/${project.slug}`} aria-label={`Voir le projet ${project.name}`}>
        <VisuelProjet project={project} />
      </Link>

      <div className="projet-vedette-texte">
        <p className="projet-meta">
          {project.kind} / {project.year} / {project.status}
        </p>
        <h3>
          <Link to={`/projets/${project.slug}`}>{project.name}</Link>
        </h3>
        <p className="projet-accroche">{project.headline}</p>
        {project.stack.length > 0 && (
          <p className="projet-outils">{project.stack.join(', ')}</p>
        )}
        <Link className="lien-texte" to={`/projets/${project.slug}`}>Lire le projet</Link>
      </div>
    </article>
  );
}

function SectionProjets({ projects }) {
  const vedettes = projects.filter((project) => project.category === 'personnel').slice(0, 2);

  return (
    <section className="section section-projets">
      <div className="conteneur">
        <div className="entete-section">
          <h2>Projets</h2>
          <p>
            Des projets nés d’un besoin concret, en dehors des cours. Aracore vient d’une laverie étudiante,
            CRAPH.fr d’une demande institutionnelle.
          </p>
        </div>

        {vedettes.length > 0 ? (
          <div className="projets-vedettes">
            {vedettes.map((project, index) => (
              <ProjetVedette key={project.slug} project={project} inverse={index % 2 === 1} />
            ))}
          </div>
        ) : (
          <p className="texte-doux">Les projets sont en préparation.</p>
        )}

        <Link className="lien-discret" to="/projets">Tous les projets</Link>
      </div>
    </section>
  );
}

function SectionEnCours() {
  return (
    <section className="section section-en-cours">
      <div className="conteneur en-cours-grille">
        <h2>En cours</h2>
        <div>
          <p>
            Les projets académiques sont en préparation. Cette rubrique sera complétée quand ils seront assez avancés pour être présentés.
          </p>
          <Link className="lien-texte" to="/projets">Voir la page Projets</Link>
        </div>
      </div>
    </section>
  );
}

function SectionCompetences() {
  const selection = skillGroups.filter((group) =>
    ['web', 'applications', 'electronique', 'interface'].includes(group.id)
  );

  return (
    <section className="section section-competences">
      <div className="conteneur">
        <div className="entete-section">
          <h2>Compétences</h2>
          <p>
            Les outils que j’utilise le plus souvent dans mes projets et ceux que je travaille en BUT GEII.
          </p>
        </div>

        <div className="competences-grille">
          {selection.map((group) => (
            <div className="competence-item" key={group.id}>
              <h3>{group.title}</h3>
              <p>{group.description}</p>
              <p className="competence-outils">{group.tools.join(', ')}</p>
            </div>
          ))}
        </div>

        <Link className="lien-discret" to="/expertise">Voir toutes les compétences</Link>
      </div>
    </section>
  );
}

function SectionParcours() {
  return (
    <section className="section section-parcours">
      <div className="conteneur parcours-grille">
        <div className="parcours-texte">
          <h2>En dehors du code</h2>
          <p>
            Je suis élève en BUT GEII à Poitiers. Je boxe à temps partiel et je suis étudiant entrepreneur (SNEE) avec Aracore.
            Je participe aussi à la refonte du site du CRAPH, un centre de réadaptation et d’appareillage à Libreville.
          </p>
          <Link className="lien-texte" to="/a-propos">Lire mon parcours</Link>
        </div>

        <figure className="parcours-photo">
          <img
            src="/images/boxe-wide.jpg"
            alt="Session de boxe à l’université de Poitiers"
            loading="lazy"
          />
          <figcaption>Nuit de la boxe universitaire, Poitiers.</figcaption>
        </figure>
      </div>
    </section>
  );
}

function SectionContact() {
  return (
    <section className="section section-contact-accueil">
      <div className="conteneur contact-accueil">
        <div>
          <h2>Vous avez un projet ou une question ?</h2>
          <p>Écrivez-moi directement. Je réponds dès que possible, souvent en fin de journée.</p>
        </div>
        <a className="lien-contact" href={`mailto:${profile.email}`}>{profile.email}</a>
      </div>
    </section>
  );
}

export default function Accueil() {
  const projects = useProjects();

  return (
    <>
      <Seo
        description="Portfolio de Huriel Nguimbi, élève en BUT GEII à Poitiers. Aracore, CRAPH.fr et compétences en développement, électronique et design PCB."
        schemas={[
          {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: profile.name,
            url: 'https://beyond31.online',
            image: `https://beyond31.online${profile.photo}`,
            jobTitle: 'Élève en BUT Génie électrique et informatique industrielle',
            sameAs: [
              'https://www.linkedin.com/in/huriel-nguimbi-nguimbi-658a65312',
              'https://github.com/nw4rceur',
              'https://instagram.com/beyond_31_',
            ],
          },
        ]}
      />

      <section className="hero">
        <div className="conteneur hero-grille">
          <div className="hero-texte">
            <p className="hero-nom">{profile.name}</p>
            <h1>Je construis des outils pour des problèmes du quotidien.</h1>
            <p className="hero-intro">
              Élève en BUT GEII à Poitiers, je conçois des applications et des sites à côté de mes cours.
              Aracore est né dans ma laverie étudiante. CRAPH.fr m’a fait travailler avec un centre de réadaptation à Libreville.
            </p>
            <div className="hero-actions">
              <Link className="bouton" to="/projets">Voir les projets</Link>
              <Link className="bouton bouton--secondaire" to="/contact">Me contacter</Link>
            </div>
            <ul className="hero-statuts">
              {status.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>

          <figure className="hero-portrait">
            <div className="hero-portrait-cadre">
              <img src={profile.photo} alt={profile.photoAlt} />
            </div>
            <figcaption>{profile.city}. Disponible pour échanger.</figcaption>
          </figure>
        </div>
      </section>

      <SectionProjets projects={projects} />
      <SectionEnCours />
      <SectionCompetences />
      <SectionParcours />
      <SectionContact />
    </>
  );
}
