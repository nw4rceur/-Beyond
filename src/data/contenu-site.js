export const profile = {
  name: 'Huriel Nguimbi',
  city: 'Poitiers, France',
  email: 'contact@beyond31.online',
  phone: '+33 6 25 13 96 27',
  photo: '/images/huriel-headshot.jpg',
  photoAlt: 'Portrait de Huriel Nguimbi',
};

export const navigation = [
  { to: '/projets', label: 'Projets' },
  { to: '/expertise', label: 'Compétences' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/contact', label: 'Contact' },
];

export const socialLinks = [
  { label: 'Instagram', href: 'https://instagram.com/beyond_31_' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/huriel-nguimbi-nguimbi-658a65312' },
  { label: 'GitHub', href: 'https://github.com/nw4rceur' },
];

export const skillGroups = [
  {
    id: 'web',
    title: 'Développement web',
    description: 'Interfaces et sites, du premier écran à la mise en ligne.',
    tools: ['React', 'JavaScript', 'HTML', 'CSS'],
  },
  {
    id: 'applications',
    title: 'Applications',
    description: 'Applications mobiles et web pensées pour un usage précis.',
    tools: ['Flutter', 'Dart', 'Firebase', 'PWA'],
  },
  {
    id: 'donnees',
    title: 'Données et backend',
    description: 'Stockage, authentification et règles d’accès aux données.',
    tools: ['Supabase', 'PostgreSQL', 'SQL', 'Auth'],
  },
  {
    id: 'electronique',
    title: 'Électronique et PCB',
    description: 'Programmation de cartes et conception de circuits imprimés.',
    tools: ['Langage C', 'C# (débutant)', 'Design PCB', 'Altium Designer'],
  },
  {
    id: 'interface',
    title: 'Interface et produit',
    description: 'Comprendre le besoin, organiser l’information et dessiner l’interface.',
    tools: ['UI/UX', 'Prototypage', 'Design system', 'Identité'],
  },
  {
    id: 'visibilite',
    title: 'Web et visibilité',
    description: 'Structure, performance et référencement naturel.',
    tools: ['SEO', 'Accessibilité', 'Performance', 'Git'],
  },
];

export const learningNow = [
  'Langage C',
  'C# (débutant)',
  'Design PCB',
  'Altium Designer',
];

export const status = [
  'Élève en BUT Génie électrique et informatique industrielle',
  'Boxeur à temps partiel',
  'Étudiant entrepreneur (SNEE) avec Aracore',
];

export const aboutRows = [
  {
    label: 'Formation',
    text: 'Élève en BUT Génie électrique et informatique industrielle à l’IUT de Poitiers.',
  },
  {
    label: 'Entrepreneuriat',
    text: 'Statut national étudiant-entrepreneur (SNEE) obtenu avec Aracore.',
  },
  {
    label: 'Sport',
    text: 'Boxeur à temps partiel. J’ai participé à la Nuit de la boxe universitaire 2025-2026 et terminé à la deuxième place.',
  },
  {
    label: 'Engagement',
    text: 'Engagement au CRAPH, où j’ai travaillé sur la refonte du site et la présence en ligne du centre.',
  },
];

export const projectCategories = {
  personnel: 'Projet personnel',
  'en-cours': 'En cours',
};
