import Link from "next/link";

import { CompetitionFilter } from "@/components/stats/CompetitionFilter";
import { COMPETITION_LABELS } from "@/constants/competitions";
import { FIXTURES } from "@/data/2026-27/fixtures";
import { PLAYERS } from "@/data/2026-27/players";
import {
  PLAYER_SORTS,
  computeGoalkeeperStats,
  computePlayerStats,
  outfieldPlayers,
  sortGoalkeepers,
  sortPlayers,
} from "@/lib/player-stats";
import type { PlayerSort } from "@/lib/player-stats";
import type { Competition } from "@/types/match";
import type { PlayerPosition } from "@/types/player";

type PlayersStatsPageProps = {
  searchParams: Promise<{ competition?: string; sort?: string }>;
};

const COLUMNS: { sort: PlayerSort; label: string; title?: string }[] = [
  { sort: "games", label: "Jogos" },
  { sort: "goals", label: "Golos" },
  { sort: "assists", label: "Assistências" },
  { sort: "contributions", label: "G+A", title: "Golos + assistências" },
];

// Jogadores que já não estão no plantel (active: false) ficam a cinzento com um
// asterisco (*). Os que estão emprestados levam dois (**).
const LOANED_PLAYER_IDS: ReadonlySet<string> = new Set(["prpic"]);

const LEFT_LEGEND = "Já não está no clube";
const LOAN_LEGEND = "Emprestado";

type InactiveInfo = { id: string; active: boolean };

function InactiveMark({ id, active }: InactiveInfo) {
  if (active) return null;

  const loaned = LOANED_PLAYER_IDS.has(id);
  const legend = loaned ? LOAN_LEGEND : LEFT_LEGEND;

  return (
    <span title={legend} aria-label={legend}>
      {loaned ? "**" : "*"}
    </span>
  );
}

function InactiveLegend({ players }: { players: InactiveInfo[] }) {
  const inactive = players.filter((player) => !player.active);
  const hasLeft = inactive.some((player) => !LOANED_PLAYER_IDS.has(player.id));
  const hasLoaned = inactive.some((player) => LOANED_PLAYER_IDS.has(player.id));

  if (!hasLeft && !hasLoaned) return null;

  return (
    <div className="mt-3 space-y-1 text-xs text-slate-400">
      {hasLeft && <p>* {LEFT_LEGEND}</p>}
      {hasLoaned && <p>** {LOAN_LEGEND}</p>}
    </div>
  );
}

const POSITION_LABELS: Record<PlayerPosition, string> = {
  GR: "GR",
  DEF: "Def.",
  MED: "Méd.",
  AVA: "Av.",
};

function parseCompetition(value?: string): Competition | undefined {
  return value && value in COMPETITION_LABELS
    ? (value as Competition)
    : undefined;
}

function parseSort(value?: string): PlayerSort {
  return PLAYER_SORTS.find((sort) => sort === value) ?? "contributions";
}

function buildSortHref(sort: PlayerSort, competition?: Competition) {
  const params = new URLSearchParams({ sort });

  if (competition) params.set("competition", competition);

  return `/stats/players?${params.toString()}`;
}

export default async function PlayersStatsPage({
  searchParams,
}: PlayersStatsPageProps) {
  const params = await searchParams;
  const competition = parseCompetition(params.competition);
  const sort = parseSort(params.sort);

  const result = computePlayerStats(FIXTURES, PLAYERS, competition);
  const players = sortPlayers(outfieldPlayers(result.players), sort);

  const goalkeeperResult = computeGoalkeeperStats(
    FIXTURES,
    PLAYERS,
    competition
  );
  const goalkeepers = sortGoalkeepers(goalkeeperResult.goalkeepers);

  const scope = competition
    ? COMPETITION_LABELS[competition]
    : "todas as competições";

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Estatísticas dos jogadores
      </h1>

      <p className="mt-2 text-slate-600">
        FC Porto na época 2026/27 ({scope}).
      </p>

      <div className="mt-8">
        <CompetitionFilter
          basePath="/stats/players"
          selected={competition}
          query={{ sort: params.sort ? sort : undefined }}
        />
      </div>

      {result.unknownNames.length > 0 && (
        <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Há nomes nos jogos que não estão no plantel e por isso não foram
          contados: {result.unknownNames.join(", ")}.
        </p>
      )}

      {players.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-sm text-slate-500">
          Ainda não há estatísticas de jogadores nesta seleção.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[520px] text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-12 px-4 py-3 text-left font-medium">#</th>
                <th className="px-4 py-3 text-left font-medium">Jogador</th>

                {COLUMNS.map((column) => (
                  <th
                    key={column.sort}
                    aria-sort={sort === column.sort ? "descending" : undefined}
                    className="px-4 py-3 text-right font-medium"
                  >
                    <Link
                      href={buildSortHref(column.sort, competition)}
                      title={column.title}
                      className={
                        sort === column.sort
                          ? "text-blue-600"
                          : "hover:text-slate-900"
                      }
                    >
                      {column.label}
                      {sort === column.sort ? " ↓" : ""}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {players.map((player, index) => (
                <tr
                  key={player.id}
                  className={`border-t border-slate-100 ${
                    player.active ? "" : "opacity-50"
                  }`}
                >
                  <td className="px-4 py-3 text-slate-400">{index + 1}</td>

                  <th
                    scope="row"
                    className="px-4 py-3 text-left font-medium text-slate-900"
                  >
                    {player.name}
                    <InactiveMark id={player.id} active={player.active} />
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      {POSITION_LABELS[player.position]}
                    </span>
                  </th>

                  {COLUMNS.map((column) => (
                    <td
                      key={column.sort}
                      className={`px-4 py-3 text-right ${
                        sort === column.sort
                          ? "font-semibold text-slate-900"
                          : ""
                      }`}
                    >
                      {player[column.sort]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <InactiveLegend players={players} />

      {goalkeepers.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Guarda-redes
          </h2>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[520px] text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-12 px-4 py-3 text-left font-medium">#</th>
                  <th className="px-4 py-3 text-left font-medium">Jogador</th>
                  <th className="px-4 py-3 text-right font-medium">Jogos</th>
                  <th className="px-4 py-3 text-right font-medium">
                    Golos sofridos
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    Sofridos/jogo
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    Clean sheets
                  </th>
                </tr>
              </thead>

              <tbody>
                {goalkeepers.map((goalkeeper, index) => (
                  <tr
                    key={goalkeeper.id}
                    className={`border-t border-slate-100 ${
                      goalkeeper.active ? "" : "opacity-50"
                    }`}
                  >
                    <td className="px-4 py-3 text-slate-400">{index + 1}</td>

                    <th
                      scope="row"
                      className="px-4 py-3 text-left font-medium text-slate-900"
                    >
                      {goalkeeper.name}
                      <InactiveMark id={goalkeeper.id} active={goalkeeper.active} />
                    </th>

                    <td className="px-4 py-3 text-right">{goalkeeper.games}</td>
                    <td className="px-4 py-3 text-right">
                      {goalkeeper.conceded}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {goalkeeper.concededPerGame === null
                        ? "–"
                        : goalkeeper.concededPerGame.toLocaleString("pt-PT", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">
                      {goalkeeper.cleanSheets}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <InactiveLegend players={goalkeepers} />

          <p className="mt-3 text-xs text-slate-400">
            Golos sofridos e clean sheets contam nos jogos em que jogou um só
            guarda-redes (incluem autogolos dos nossos jogadores).
            {goalkeeperResult.sharedMatches > 0 &&
              ` Em ${goalkeeperResult.sharedMatches} ${
                goalkeeperResult.sharedMatches === 1 ? "jogo" : "jogos"
              } jogou mais do que um guarda-redes: conta como jogo para todos, mas sem golos sofridos nem clean sheet.`}
          </p>
        </section>
      )}

      <p className="mt-8 text-xs text-slate-400">
        Golos e assistências vêm dos marcadores registados em cada jogo. Os
        jogos só contam nos jogos com a lista de jogadores preenchida (
        {result.matchesWithLineup} {result.matchesWithLineup === 1 ? "jogo" : "jogos"}
        ). Autogolos não contam para o marcador. G+A = golos + assistências.
      </p>
    </main>
  );
}
