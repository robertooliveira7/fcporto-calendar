export type Competition =
  | "liga"
  | "taca-portugal"
  | "taca-liga"
  | "supertaca"
  | "champions-league";

export type MatchStatus =
  | "scheduled"
  | "live"
  | "finished"
  | "postponed"
  | "cancelled";

export type Goal = {
  team: "fc-porto" | "opponent";
  scorer: string;
  minute: string;
  penalty: boolean;
  /** Jogador do FC Porto que fez a assistência (opcional). */
  assist?: string;
};

export type Match = {
  id: string;
  opponent: string;
  competition: Competition;
  round: string;
  date: string | null;
  stadium: string;
  venue: "home" | "away" | "neutral";
  status: MatchStatus;
  score: {
    fcPorto: number;
    opponent: number;
  } | null;
  penaltyShootout?: {
    fcPorto: number;
    opponent: number;
  } | null;
  goals: Goal[];
  /** Jogadores do FC Porto que jogaram (opcional). Nomes do plantel. */
  played?: string[];
  fcPortoCrest?: string;
  opponentCrest?: string;
};
