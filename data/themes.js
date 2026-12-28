window.LinguaData = window.LinguaData || {
  themes: [],
  decks: {},
  lessons: {}
};

window.LinguaData.themes = [
  {
    id: "salutations",
    label: "Salutations & échanges",
    shortLabel: "Salutations",
    goal: "daily",
    description: "Politesse, présentations et formules indispensables."
  },
  {
    id: "personnes",
    label: "Personnes & famille",
    shortLabel: "Personnes",
    goal: "daily",
    description: "Pronoms, proches, relations et rôles sociaux."
  },
  {
    id: "verbes",
    label: "Verbes essentiels",
    shortLabel: "Verbes",
    goal: "daily",
    description: "Les actions les plus fréquentes pour construire des phrases."
  },
  {
    id: "temps",
    label: "Temps, dates & nombres",
    shortLabel: "Temps",
    goal: "daily",
    description: "Heures, jours, moments de la journée et chiffres."
  },
  {
    id: "maison",
    label: "Maison & quotidien",
    shortLabel: "Maison",
    goal: "daily",
    description: "Pièces, objets usuels et routines de tous les jours."
  },
  {
    id: "alimentation",
    label: "Nourriture & boissons",
    shortLabel: "Alimentation",
    goal: "travel",
    description: "Commander au café ou au restaurant et faire ses courses."
  },
  {
    id: "voyage",
    label: "Ville & voyages",
    shortLabel: "Voyages",
    goal: "travel",
    description: "Transports, directions, hébergement et lieux publics."
  },
  {
    id: "travail",
    label: "Travail & communication",
    shortLabel: "Travail",
    goal: "work",
    description: "Bureau, réunions, projets et échanges professionnels."
  },
  {
    id: "nature",
    label: "Corps, santé & nature",
    shortLabel: "Santé & nature",
    goal: "daily",
    description: "Bien-être, météo, animaux et environnement."
  },
  {
    id: "adjectifs",
    label: "Adjectifs & mots de liaison",
    shortLabel: "Adjectifs & liens",
    goal: "work",
    description: "Nuancer ses propos, décrire et relier ses idées."
  },
  {
    id: "idioms",
    label: "Expressions & phrasal verbs (B1/B2)",
    shortLabel: "Idiomes B1/B2",
    goal: "work",
    description: "Tournures idiomatiques, phrasal verbs et expressions naturelles."
  }
];
