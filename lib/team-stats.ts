import type { Competition, Match } from "@/types/match";

export type RecordLine = {
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
};

export type FormResult = "W" | "D" | "L";

export type TeamStats = RecordLine & {
  goalDifference: number;
  cleanSheets: number;
  /** Percentagem de vitórias, arredondada (0 a 100). */
  winRate: number;
  goalsForPerMatch: number;
  goalsAgainstPerMatch: number;
  home: RecordLine;
  away: RecordLine;
  /** Últimos resultados, do mais antigo para o mais recente. */
  form: FormResult[];
};

const FORM_LENGTH = 5;

function emptyRecord(): RecordLine {
  return {
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
  };
}

type FinishedMatch = Match & {
  score: NonNullable<Match["score"]>;
};

function isFinished(match: Match): match is FinishedMatch {
  return match.status === "finished" && match.score !== null;
}

function getResult(match: FinishedMatch): FormResult {
  const { fcPorto, opponent } = match.score;

  // Os penáltis não contam: um jogo empatado nos 90/120 minutos é empate.
  if (fcPorto > opponent) return "W";
  if (fcPorto < opponent) return "L";

  return "D";
}

function addToRecord(record: RecordLine, match: FinishedMatch) {
  const result = getResult(match);

  record.played += 1;
  record.goalsFor += match.score.fcPorto;
  record.goalsAgainst += match.score.opponent;

  if (result === "W") record.wins += 1;
  else if (result === "D") record.draws += 1;
  else record.losses += 1;
}

function average(total: number, played: number): number {
  return played === 0 ? 0 : total / played;
}

/**
 * Calcula as estatísticas da equipa a partir dos jogos já terminados.
 * Com `competition`, só conta os jogos dessa competição.
 */
export function computeTeamStats(
  matches: Match[],
  competition?: Competition
): TeamStats {
  const finished = matches
    .filter(isFinished)
    .filter((match) => !competition || match.competition === competition)
    .sort(
      (a, b) =>
        new Date(a.date ?? 0).getTime() - new Date(b.date ?? 0).getTime()
    );

  const total = emptyRecord();
  const home = emptyRecord();
  const away = emptyRecord();
  let cleanSheets = 0;

  for (const match of finished) {
    addToRecord(total, match);

    if (match.venue === "home") addToRecord(home, match);
    if (match.venue === "away") addToRecord(away, match);
    if (match.score.opponent === 0) cleanSheets += 1;
  }

  return {
    ...total,
    goalDifference: total.goalsFor - total.goalsAgainst,
    cleanSheets,
    winRate:
      total.played === 0
        ? 0
        : Math.round((total.wins / total.played) * 100),
    goalsForPerMatch: average(total.goalsFor, total.played),
    goalsAgainstPerMatch: average(total.goalsAgainst, total.played),
    home,
    away,
    form: finished.slice(-FORM_LENGTH).map(getResult),
  };
}
