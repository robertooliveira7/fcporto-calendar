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
