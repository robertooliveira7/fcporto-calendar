import type { FootballDataMatch, FootballDataTeam } from "@/types/football-data";
import type { Match } from "@/types/match";

export function makeMatch(overrides: Partial<Match> = {}): Match {
  return {
    id: "jogo-1",
    opponent: "Adversário",
    competition: "liga",
    round: "Jornada 1",
    date: "2026-11-25T20:00:00Z",
    stadium: "",
    venue: "home",
    status: "scheduled",
    score: null,
    goals: [],
    ...overrides,
  };
}

export function makeTeam(
  id: number,
  shortName: string
): FootballDataTeam {
  return {
    id,
    name: shortName,
    shortName,
    tla: shortName.slice(0, 3).toUpperCase(),
    crest: `https://crests.example/${id}.png`,
  };
}

export const FC_PORTO_TEAM = makeTeam(503, "FC Porto");

export function makeApiMatch(
  overrides: Partial<FootballDataMatch> = {}
): FootballDataMatch {
  return {
    id: 1,
    utcDate: "2026-11-29T20:30:00Z",
    status: "FINISHED",
    matchday: 12,
    homeTeam: FC_PORTO_TEAM,
    awayTeam: makeTeam(498, "Sporting CP"),
    score: { fullTime: { home: 2, away: 0 } },
    ...overrides,
  };
}
