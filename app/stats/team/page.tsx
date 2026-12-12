import { CompetitionFilter } from "@/components/stats/CompetitionFilter";
import { StatCard } from "@/components/stats/StatCard";
import { COMPETITION_LABELS } from "@/constants/competitions";
import { computeTeamStats } from "@/lib/team-stats";
import type { FormResult, RecordLine } from "@/lib/team-stats";
import { getAllFixtures } from "@/services/matches";
import type { Competition } from "@/types/match";

// Usa as APIs de jogos: evita fazer os pedidos durante o build.
export const dynamic = "force-dynamic";

type TeamStatsPageProps = {
  searchParams: Promise<{ competition?: string }>;
};

const FORM_STYLES: Record<FormResult, { label: string; className: string }> = {
  W: { label: "V", className: "bg-emerald-100 text-emerald-700" },
  D: { label: "E", className: "bg-slate-100 text-slate-600" },
  L: { label: "D", className: "bg-red-100 text-red-700" },
};

function parseCompetition(value?: string): Competition | undefined {
  return value && value in COMPETITION_LABELS
    ? (value as Competition)
    : undefined;
}

function formatAverage(value: number): string {
  return value.toLocaleString("pt-PT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function VenueRow({ label, record }: { label: string; record: RecordLine }) {
  return (
    <tr className="border-t border-slate-100">
      <th scope="row" className="px-4 py-3 text-left font-medium text-slate-900">
        {label}
      </th>
      <td className="px-4 py-3 text-right">{record.played}</td>
      <td className="px-4 py-3 text-right">{record.wins}</td>
      <td className="px-4 py-3 text-right">{record.draws}</td>
      <td className="px-4 py-3 text-right">{record.losses}</td>
      <td className="px-4 py-3 text-right">{record.goalsFor}</td>
      <td className="px-4 py-3 text-right">{record.goalsAgainst}</td>
    </tr>
  );
}

export default async function TeamStatsPage({
  searchParams,
}: TeamStatsPageProps) {
  const { competition: competitionParam } = await searchParams;
  const competition = parseCompetition(competitionParam);

  const fixtures = await getAllFixtures();
  const stats = computeTeamStats(fixtures, competition);

  const scope = competition
    ? COMPETITION_LABELS[competition]
    : "todas as competições";

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Estatísticas da equipa
      </h1>

      <p className="mt-2 text-slate-600">
        FC Porto na época 2026/27 ({scope}).
      </p>

      <div className="mt-8">
        <CompetitionFilter basePath="/stats/team" selected={competition} />
      </div>

      {stats.played === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-sm text-slate-500">
          Ainda não há jogos terminados nesta seleção.
        </p>
      ) : (
        <>
          <section
            aria-label="Resumo"
            className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4"
          >
            <StatCard label="Jogos" value={stats.played} />
            <StatCard label="Vitórias" value={stats.wins} tone="win" />
            <StatCard label="Empates" value={stats.draws} tone="draw" />
            <StatCard label="Derrotas" value={stats.losses} tone="loss" />
            <StatCard label="Golos marcados" value={stats.goalsFor} />
            <StatCard label="Golos sofridos" value={stats.goalsAgainst} />
            <StatCard
              label="Diferença de golos"
              value={stats.goalDifference > 0 ? `+${stats.goalDifference}` : stats.goalDifference}
            />
            <StatCard
              label="Jogos sem sofrer golos"
              value={stats.cleanSheets}
            />
            <StatCard label="% de vitórias" value={`${stats.winRate}%`} />
            <StatCard
              label="Golos marcados por jogo"
              value={formatAverage(stats.goalsForPerMatch)}
            />
            <StatCard
              label="Golos sofridos por jogo"
              value={formatAverage(stats.goalsAgainstPerMatch)}
            />
          </section>

          <section aria-label="Forma recente" className="mt-10">
            <h2 className="text-lg font-semibold text-slate-900">
              Forma recente
            </h2>

            <div className="mt-3 flex gap-2">
              {stats.form.map((result, index) => (
                <span
                  key={index}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${FORM_STYLES[result].className}`}
                >
                  {FORM_STYLES[result].label}
                </span>
              ))}
            </div>

            <p className="mt-2 text-xs text-slate-400">
              Últimos {stats.form.length} jogos, do mais antigo para o mais recente.
            </p>
          </section>

          <section aria-label="Casa e fora" className="mt-10">
            <h2 className="text-lg font-semibold text-slate-900">
              Em casa e fora
            </h2>

            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full min-w-[480px] text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium" />
                    <th className="px-4 py-3 text-right font-medium">J</th>
                    <th className="px-4 py-3 text-right font-medium">V</th>
                    <th className="px-4 py-3 text-right font-medium">E</th>
                    <th className="px-4 py-3 text-right font-medium">D</th>
                    <th className="px-4 py-3 text-right font-medium">GM</th>
                    <th className="px-4 py-3 text-right font-medium">GS</th>
                  </tr>
                </thead>
                <tbody>
                  <VenueRow label="Em casa" record={stats.home} />
                  <VenueRow label="Fora" record={stats.away} />
                </tbody>
              </table>
            </div>
          </section>

          <p className="mt-8 text-xs text-slate-400">
            Contam apenas os jogos terminados. Os jogos decididos nos penáltis
            contam como empate.
          </p>
        </>
      )}
    </main>
  );
}
