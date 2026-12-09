export type Standing = {
  position: number;
  team: string;
  /** URL ou caminho do emblema do clube (opcional). */
  crest?: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};
