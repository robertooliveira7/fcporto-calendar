import { findPlayer } from "@/lib/players";
import type { Competition, Match } from "@/types/match";
import type { Player, PlayerPosition } from "@/types/player";

export type PlayerTotals = {
  id: string;
  name: string;
  number?: number;
  position: PlayerPosition;
  games: number;
  goals: number;
  assists: number;
  /** Participações em golos: golos + assistências. */
  contributions: number;
  /** false = já não está no clube. */
  active: boolean;
};

export type GoalkeeperTotals = {
  id: string;
  name: string;
  number?: number;
  active: boolean;
  games: number;
  /** Golos sofridos nos jogos em que foi o único guarda-redes a jogar. */
  conceded: number;
  /** Jogos sem sofrer golos em que foi o único guarda-redes a jogar. */
  cleanSheets: number;
  /** Golos sofridos por jogo; null se ainda não há jogos com dados. */
  concededPerGame: number | null;
};

export type GoalkeeperStatsResult = {
  goalkeepers: GoalkeeperTotals[];
  /** Jogos em que jogou mais do que um guarda-redes (sem golos sofridos atribuídos). */
  sharedMatches: number;
};

export type PlayerSort = "contributions" | "goals" | "assists" | "games";

export const PLAYER_SORTS: PlayerSort[] = [
  "contributions",
  "goals",
  "assists",
  "games",
];

export type PlayerStatsResult = {
  players: PlayerTotals[];
  /** Nomes escritos nos jogos que não existem no plantel. */
  unknownNames: string[];
  /** Jogos com a lista de jogadores preenchida. */
  matchesWithLineup: number;
};

// Critério principal primeiro; os seguintes servem para desempatar.
const SORT_ORDER: Record<PlayerSort, PlayerSort[]> = {
  contributions: ["contributions", "goals", "games"],
  goals: ["goals", "assists", "games"],
  assists: ["assists", "goals", "games"],
  games: ["games", "goals", "assists"],
};

// Um autogolo vem escrito como "Nome (ag)" ou "Nome (autogolo)" e não conta para esse jogador.
function isOwnGoal(scorer: string): boolean {
  return /\((ag|autogolo)\)/i.test(scorer);
}

/**
 * Soma jogos, golos e assistências de cada jogador do plantel.
 *
 * - Golos e assistências contam em todos os jogos com marcadores.
 * - Os jogos só contam nos jogos com a lista `played` preenchida (e um
 *   marcador ou assistente conta sempre como tendo jogado).
 */
export function computePlayerStats(
  matches: Match[],
  roster: Player[],
  competition?: Competition
): PlayerStatsResult {
  const totals = new Map<string, PlayerTotals>();
  const unknown = new Set<string>();
  let matchesWithLineup = 0;

  for (const player of roster) {
    totals.set(player.id, {
      id: player.id,
      name: player.name,
      number: player.number,
      position: player.position,
      games: 0,
      goals: 0,
      assists: 0,
      contributions: 0,
      active: player.active !== false,
    });
  }

  function resolve(name: string): PlayerTotals | undefined {
    const player = findPlayer(roster, name);

    if (!player) {
      unknown.add(name);
      return undefined;
    }

    return totals.get(player.id);
  }

  for (const match of matches) {
    if (competition && match.competition !== competition) continue;

    const appeared = new Set<string>();

    for (const goal of match.goals) {
      if (goal.team !== "fc-porto") continue;

      if (!isOwnGoal(goal.scorer)) {
        const scorer = resolve(goal.scorer);

        if (scorer) {
          scorer.goals += 1;
          appeared.add(scorer.id);
        }
      }

      if (goal.assist) {
        const assistant = resolve(goal.assist);

        if (assistant) {
          assistant.assists += 1;
          appeared.add(assistant.id);
        }
      }
    }

    if (match.played && match.played.length > 0) {
      matchesWithLineup += 1;

      for (const name of match.played) {
        const player = resolve(name);

        if (player) appeared.add(player.id);
      }

      for (const id of appeared) {
        totals.get(id)!.games += 1;
      }
    }
  }

  for (const player of totals.values()) {
    player.contributions = player.goals + player.assists;
  }

  const players = [...totals.values()].filter(
    (player) => player.games + player.goals + player.assists > 0
  );

  return {
    players,
    unknownNames: [...unknown].sort(),
    matchesWithLineup,
  };
}

export function sortPlayers(
  players: PlayerTotals[],
  sort: PlayerSort
): PlayerTotals[] {
  const order = SORT_ORDER[sort];

  return [...players].sort((a, b) => {
    // Quem já saiu do clube fica sempre no fim, seja qual for a ordenação.
    if (a.active !== b.active) return a.active ? -1 : 1;

    for (const key of order) {
      if (b[key] !== a[key]) return b[key] - a[key];
    }

    return a.name.localeCompare(b.name, "pt");
  });
}

/** Jogadores de campo: tira os guarda-redes, a não ser que tenham marcado ou assistido. */
export function outfieldPlayers(players: PlayerTotals[]): PlayerTotals[] {
  return players.filter(
    (player) => player.position !== "GR" || player.contributions > 0
  );
}

// Golos sofridos pela equipa: o resultado, quando existe; senão, os golos do
// adversário registados no jogo (incluindo autogolos dos nossos jogadores).
function concededGoals(match: Match): number {
  if (match.score) return match.score.opponent;

  return match.goals.filter((goal) => goal.team === "opponent").length;
}

/**
 * Estatísticas dos guarda-redes do plantel.
 *
 * - Só conta jogos com a lista `played` preenchida.
 * - Se jogou um só guarda-redes, ele fica com os golos sofridos e o clean sheet.
 * - Se jogaram dois ou mais, o jogo conta para todos, mas sem golos sofridos
 *   nem clean sheet (não dá para saber quem sofreu cada golo).
 */
export function computeGoalkeeperStats(
  matches: Match[],
  roster: Player[],
  competition?: Competition
): GoalkeeperStatsResult {
  const goalkeepers = roster.filter((player) => player.position === "GR");
  const ids = new Set(goalkeepers.map((player) => player.id));

  const totals = new Map<string, GoalkeeperTotals & { soloGames: number }>();

  for (const player of goalkeepers) {
    totals.set(player.id, {
      id: player.id,
      name: player.name,
      number: player.number,
      active: player.active !== false,
      games: 0,
      conceded: 0,
      cleanSheets: 0,
      concededPerGame: null,
      soloGames: 0,
    });
  }

  let sharedMatches = 0;

  for (const match of matches) {
    if (competition && match.competition !== competition) continue;
    if (!match.played || match.played.length === 0) continue;

    const playing = new Set<string>();

    for (const name of match.played) {
      const player = findPlayer(roster, name);

      if (player && ids.has(player.id)) playing.add(player.id);
    }

    if (playing.size === 0) continue;

    for (const id of playing) totals.get(id)!.games += 1;

    if (playing.size > 1) {
      sharedMatches += 1;
      continue;
    }

    const goalkeeper = totals.get([...playing][0])!;
    const conceded = concededGoals(match);

    goalkeeper.soloGames += 1;
    goalkeeper.conceded += conceded;

    if (conceded === 0) goalkeeper.cleanSheets += 1;
  }

  const result: GoalkeeperTotals[] = [];

  for (const { soloGames, ...goalkeeper } of totals.values()) {
    if (goalkeeper.games === 0) continue;

    result.push({
      ...goalkeeper,
      concededPerGame: soloGames > 0 ? goalkeeper.conceded / soloGames : null,
    });
  }

  return { goalkeepers: result, sharedMatches };
}

export function sortGoalkeepers(
  goalkeepers: GoalkeeperTotals[]
): GoalkeeperTotals[] {
  return [...goalkeepers].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    if (b.games !== a.games) return b.games - a.games;
    if (b.cleanSheets !== a.cleanSheets) return b.cleanSheets - a.cleanSheets;
    if (a.conceded !== b.conceded) return a.conceded - b.conceded;

    return a.name.localeCompare(b.name, "pt");
  });
}
