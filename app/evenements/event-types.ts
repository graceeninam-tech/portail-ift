export type EvenementPublic = {
  id: number;
  titre: string;
  participants: number;
  participantsMaximum: number;
  theme: string;
  banniere: string | null;
  jour: string;
  dateISO: string;
  debut: string;
  fin: string;
  communauteId: number;
  communauteNom: string;
  aLaUne: boolean;
  compteRendu?: string;
};
