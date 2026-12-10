import React from 'react';
import { Link } from 'react-router-dom';

import Seo from '../components/MetadonneesSeo';
import { learningNow, skillGroups } from '../data/contenu-site';

export default function Competences() {
  return (
    <>
      <Seo
        title="Compétences"
        path="/expertise"
        description="Développement web, Flutter, Supabase, UI/UX, langage C, C# débutant, design PCB et Altium Designer : les compétences travaillées par Huriel Nguimbi."
      />

      <section className="entete-page">
        <div className="conteneur">
          <h1>Compétences</h1>
          <p>
            Les outils que j’utilise dans mes projets et ceux que je travaille en BUT GEII.
            Je les présente par ce que je sais en faire, pas comme une collection de logos.
          </p>
        </div>
      </section>

      <section className="section-competences-page">
        <div className="conteneur competences-page-grille">
          {skillGroups.map((group) => (
            <article className="competence-page-item" key={group.id} id={group.id}>
              <h2>{group.title}</h2>
              <p>{group.description}</p>
              <p className="competence-outils">{group.tools.join(', ')}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-apprentissage">
        <div className="conteneur apprentissage-grille">
          <div>
            <h2>Ce que j’apprends en ce moment</h2>
            <p>
              Le langage C, le C# et la conception de cartes avec Altium Designer, dans le cadre du BUT GEII.
              J’avance à mon rythme et je documente les projets quand ils sont assez solides pour être montrés.
            </p>
          </div>
          <ul className="liste-apprentissage">
            {learningNow.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="section section-fin-page">
        <div className="conteneur fin-page">
          <p>Vous voulez voir ces compétences appliquées à un projet ?</p>
          <Link className="bouton" to="/projets">Voir les projets</Link>
        </div>
      </section>
    </>
  );
}
