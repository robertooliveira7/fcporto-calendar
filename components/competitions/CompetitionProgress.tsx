
import Image from "next/image";

import type { Match } from "@/types/match";

type CompetitionProgressProps = {
  matches: Match[];
};

// Emblema do FC Porto, para jogos que não o tragam nos dados.
const FC_PORTO_CREST = "https://crests.football-data.org/503.png";

// Emblema pequeno junto ao nome. Sem emblema, mostra um círculo cinzento
// para os nomes ficarem alinhados.
function TeamLabel({ name, crest }: { name: string; crest?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      {crest ? (
        <Image
          src={crest}
          alt=""
          width={20}
          height={20}
          unoptimized
          className="h-5 w-5 shrink-0 object-contain"
        />
      ) : (
        <span
          aria-hidden="true"
          className="h-5 w-5 shrink-0 rounded-full bg-slate-100"
        />
      )}

      {name}
    </span>
  );
}

export function CompetitionProgress({
  matches,
}: CompetitionProgressProps) {
  if (matches.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Ainda não existem jogos definidos.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {matches.map((match) => {
        const formattedDate = match.date
          ? new Intl.DateTimeFormat("pt-PT", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(match.date))
          : "Data por definir";

        // Em campo neutro, o FC Porto aparece primeiro (como no MatchCard).
        const fcPortoIsHome = match.venue !== "away";

        const homeTeam = fcPortoIsHome ? "FC Porto" : match.opponent;

        const awayTeam = fcPortoIsHome ? match.opponent : "FC Porto";

        const fcPortoCrest = match.fcPortoCrest ?? FC_PORTO_CREST;

        const homeCrest = fcPortoIsHome ? fcPortoCrest : match.opponentCrest;

        const awayCrest = fcPortoIsHome ? match.opponentCrest : fcPortoCrest;

        const formattedScore = match.score
          ? fcPortoIsHome
            ? `${match.score.fcPorto}-${match.score.opponent}`
            : `${match.score.opponent}-${match.score.fcPorto}`
          : null;

        return (
          <div
            key={match.id}
            className="border-b border-slate-100 px-6 py-4 last:border-b-0"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {match.round}
            </p>

            <div className="mt-2 flex items-center justify-between gap-6">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-slate-900">
                <TeamLabel name={homeTeam} crest={homeCrest} />

                <span className="mx-1 text-slate-400">vs</span>

                <TeamLabel name={awayTeam} crest={awayCrest} />

                {formattedScore && (
                  <span className="ml-1 text-sm font-semibold text-slate-500">
                    ({formattedScore})
                  </span>
                )}
              </p>

              <p className="shrink-0 text-sm text-slate-500">
                {formattedDate}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
