import type {
  FootballDataMatch,
  FootballDataMatchesResponse,
  FootballDataStandingsResponse,
} from "@/types/football-data";
import type { Competition, Match, MatchStatus } from "@/types/match";
import type { Standing } from "@/types/standings";

const API_BASE_URL = "https://api.football-data.org/v4";
const SEASON = 2026;

const FC_PORTO_ID = 503;
const FC_ALVERCA_ID = 7822;

// Códigos e identificadores das competições no football-data.org.
const LIGA_PORTUGAL = { code: "PPL", id: 2017 };
const CHAMPIONS_LEAGUE = { code: "CL", id: 2001 };

const DRAGAO_STADIUM = "Estádio do Dragão";

function getApiToken(): string {
  const token = process.env.FOOTBALL_DATA_API_TOKEN;

  if (!token) {
    throw new Error("FOOTBALL_DATA_API_TOKEN não está definido.");
  }

  return token;
}

/**
 * Pedido à API com token e cache de 1 hora.
 * Em caso de erro, lança uma exceção com a mensagem indicada.
 */
async function fetchFromApi<T>(
  path: string,
  errorMessage: string
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "X-Auth-Token": getApiToken(),
    },
    next: {
      revalidate: 3600,
    },
  });

  if (!response.ok) {
    throw new Error(`${errorMessage}: ${response.status}`);
  }

  return (await response.json()) as T;
}

export function mapFootballDataStatus(status: string): MatchStatus {
  switch (status) {
    case "FINISHED":
      return "finished";

    case "IN_PLAY":
    case "PAUSED":
      return "live";

    case "POSTPONED":
      return "postponed";

    case "CANCELLED":
      return "cancelled";

    default:
      return "scheduled";
  }
}

export function getLigaRound(match: FootballDataMatch): string {
  return match.matchday ? `Jornada ${match.matchday}` : "Liga";
}

// Na fase a eliminar, o nome da ronda vem da fase ("stage") do jogo,
// e não do número da jornada, para os dois jogos de cada eliminatória
// ficarem com o mesmo nome (a ida e a volta distinguem-se pelo local).
const CHAMPIONS_KNOCKOUT_ROUNDS: Record<string, string> = {
  PLAYOFFS: "Play-off",
  LAST_16: "Oitavos de final",
  QUARTER_FINALS: "Quartos de final",
  SEMI_FINALS: "Meias-finais",
  FINAL: "Final",
};

export function getChampionsRound(match: FootballDataMatch): string {
  const knockoutRound = match.stage
    ? CHAMPIONS_KNOCKOUT_ROUNDS[match.stage]
    : undefined;

  if (knockoutRound) {
    return knockoutRound;
  }

  return match.matchday
    ? `Jornada ${match.matchday}`
    : "Liga dos Campeões";
}

type MatchMapping = {
  idPrefix: string;
  competition: Competition;
  getRound: (match: FootballDataMatch) => string;
};

/**
 * Converte um jogo da API para o formato do site, do ponto de vista do
 * FC Porto (casa/fora, resultado, adversário e emblemas).
 */
export function mapApiMatch(
  match: FootballDataMatch,
  mapping: MatchMapping
): Match {
  const fcPortoIsHome = match.homeTeam.id === FC_PORTO_ID;

  const fcPortoTeam = fcPortoIsHome ? match.homeTeam : match.awayTeam;
  const opponent = fcPortoIsHome ? match.awayTeam : match.homeTeam;

  const homeScore = match.score.fullTime.home;
  const awayScore = match.score.fullTime.away;

  const hasScore = homeScore !== null && awayScore !== null;

  // Um jogo agendado à meia-noite UTC tem a data por definir.
  const date =
    match.status === "SCHEDULED" &&
    match.utcDate.endsWith("T00:00:00Z")
      ? null
      : match.utcDate;

  return {
    id: `${mapping.idPrefix}-${match.id}`,
    opponent: opponent.shortName,

    fcPortoCrest: fcPortoTeam.crest,

    opponentCrest:
      opponent.id === FC_ALVERCA_ID
        ? "/logos/alverca.png"
        : opponent.crest,

    competition: mapping.competition,
    round: mapping.getRound(match),
    date,

    stadium: fcPortoIsHome ? DRAGAO_STADIUM : "",
    venue: fcPortoIsHome ? "home" : "away",

    status: mapFootballDataStatus(match.status),

    score: hasScore
      ? {
          fcPorto: fcPortoIsHome ? homeScore : awayScore,
          opponent: fcPortoIsHome ? awayScore : homeScore,
        }
      : null,

    goals: [],
  };
}

async function fetchStandings(
  competition: { code: string },
  name: string
): Promise<Standing[]> {
  const data = await fetchFromApi<FootballDataStandingsResponse>(
    `/competitions/${competition.code}/standings?season=${SEASON}`,
    `Erro ao obter classificação da ${name}`
  );

  const totalStandings = data.standings.find(
    (standing) => standing.type === "TOTAL"
  );

  if (!totalStandings) {
    throw new Error(`Classificação geral da ${name} não encontrada.`);
  }

  return totalStandings.table.map((row) => ({
    position: row.position,
    team: row.team.shortName,
    crest:
      row.team.id === FC_ALVERCA_ID
        ? "/logos/alverca.png"
        : row.team.crest,
    played: row.playedGames,
    wins: row.won,
    draws: row.draw,
    losses: row.lost,
    goalsFor: row.goalsFor,
    goalsAgainst: row.goalsAgainst,
    goalDifference: row.goalDifference,
    points: row.points,
  }));
}

async function fetchTeamMatches(
  competition: { id: number },
  name: string,
  mapping: MatchMapping
): Promise<Match[]> {
  const data = await fetchFromApi<FootballDataMatchesResponse>(
    `/teams/${FC_PORTO_ID}/matches?season=${SEASON}&competitions=${competition.id}`,
    `Erro ao obter jogos da ${name}`
  );

  return data.matches.map((match) => mapApiMatch(match, mapping));
}

/**
 * As classificações são informação "extra": se a API falhar (por exemplo
 * com um 429 por excesso de pedidos), devolvemos uma lista vazia em vez de
 * deixar a página, ou o build, rebentar.
 */
async function loadStandingsSafely(
  label: string,
  load: () => Promise<Standing[]>
): Promise<Standing[]> {
  try {
    return await load();
  } catch (error) {
    console.error(`[football-data] ${label} indisponível:`, error);
    return [];
  }
}

export function getLigaStandings(): Promise<Standing[]> {
  return loadStandingsSafely("Classificação da Liga", () =>
    fetchStandings(LIGA_PORTUGAL, "Liga")
  );
}

export function getChampionsStandings(): Promise<Standing[]> {
  return loadStandingsSafely("Classificação da Champions", () =>
    fetchStandings(CHAMPIONS_LEAGUE, "Champions")
  );
}

export function getLigaMatches(): Promise<Match[]> {
  return fetchTeamMatches(LIGA_PORTUGAL, "Liga", {
    idPrefix: "liga-api",
    competition: "liga",
    getRound: getLigaRound,
  });
}

export function getChampionsMatches(): Promise<Match[]> {
  return fetchTeamMatches(CHAMPIONS_LEAGUE, "Champions", {
    idPrefix: "champions-api",
    competition: "champions-league",
    getRound: getChampionsRound,
  });
}
