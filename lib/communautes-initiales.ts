export type CommunauteInitiale = {
  id: number;
  nom: string;
  domaine: string;
};

export const communautesInitiales: CommunauteInitiale[] = [
  {
    id: 1,
    nom: "GDG (Google Developer Groups Lomé)",
    domaine: "Communauté de développeurs Google",
  },
  {
    id: 2,
    nom: "Notion Togo",
    domaine: "Numérique, organisation et productivité",
  },
  {
    id: 3,
    nom: "Les Pros de la Tech",
    domaine: "Réseau des professionnels du numérique",
  },
  {
    id: 4,
    nom: "Python Togo",
    domaine: "Communauté Python",
  },
  {
    id: 5,
    nom: "TDEV",
    domaine: "Communauté tech et développeurs",
  },
];
