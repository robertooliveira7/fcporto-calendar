import Image from "next/image";
import type { Standing } from "@/types/standings";

type LeagueStandingsPreviewProps = {
  standings: Standing[];
  limit?: number;
};

export function LeagueStandingsPreview({
  standings,
  limit = 5,
}: LeagueStandingsPreviewProps) {
  if (standings.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-sm text-slate-500">
        Classificação temporariamente indisponível. Tenta novamente dentro de instantes.
      </p>
    );
  }

  const visibleStandings = standings.slice(0, limit);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      {visibleStandings.map((standing) => (
        <div
          key={standing.team}
          className="grid grid-cols-[32px_28px_1fr_auto] items-center gap-3 border-b border-slate-200 px-4 py-3 last:border-b-0 sm:grid-cols-[48px_32px_1fr_auto] sm:gap-4 sm:px-6 sm:py-4"
        >
          <span className="text-sm text-slate-500">
            {standing.position}
          </span>

          <span className="flex h-7 w-7 items-center justify-center sm:h-8 sm:w-8">
            {standing.crest ? (
              <Image
                src={standing.crest}
                alt={`Símbolo ${standing.team}`}
                width={32}
                height={32}
                unoptimized
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="h-5 w-5 rounded-full bg-slate-100" />
            )}
          </span>

          <span className="font-medium text-slate-900">
            {standing.team}
          </span>

          <span className="font-semibold text-slate-900">
            {standing.points} pts
          </span>
        </div>
      ))}
    </div>
  );
}
