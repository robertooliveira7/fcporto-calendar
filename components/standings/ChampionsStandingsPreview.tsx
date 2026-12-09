import Image from "next/image";
import type { Standing } from "@/types/standings";

type ChampionsStandingsPreviewProps = {
  standings: Standing[];
  /** Mostra a classificação completa em vez das 5 equipas à volta do Porto. */
  showAll?: boolean;
};

const PORTO_NAMES = ["FC Porto", "Porto"];

function isPorto(team: string) {
  return PORTO_NAMES.includes(team);
}

export function ChampionsStandingsPreview({
  standings,
  showAll = false,
}: ChampionsStandingsPreviewProps) {
  if (standings.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-sm text-slate-500">
        Classificação temporariamente indisponível. Tenta novamente dentro de instantes.
      </p>
    );
  }

  let visibleTeams = standings;

  if (!showAll) {
    const portoIndex = standings.findIndex((standing) =>
      isPorto(standing.team)
    );

    if (portoIndex === -1) {
      return null;
    }

    const start = Math.max(
      0,
      Math.min(portoIndex - 2, standings.length - 5)
    );

    visibleTeams = standings.slice(start, start + 5);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {visibleTeams.map((team) => (
        <div
          key={team.team}
          className={`grid grid-cols-[32px_28px_1fr_auto] items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0 sm:grid-cols-[40px_32px_1fr_auto] sm:gap-4 sm:px-6 sm:py-4 ${
            isPorto(team.team) ? "bg-blue-50 font-semibold" : ""
          }`}
        >
          <span className="text-sm text-slate-500">
            {team.position}
          </span>

          <span className="flex h-7 w-7 items-center justify-center sm:h-8 sm:w-8">
            {team.crest ? (
              <Image
                src={team.crest}
                alt={`Símbolo ${team.team}`}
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
            {team.team}
          </span>

          <span className="font-bold text-slate-900">
            {team.points} pts
          </span>
        </div>
      ))}
    </div>
  );
}
