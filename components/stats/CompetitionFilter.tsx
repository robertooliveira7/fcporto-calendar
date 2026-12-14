import Link from "next/link";

import { COMPETITION_LABELS } from "@/constants/competitions";
import type { Competition } from "@/types/match";

type CompetitionFilterProps = {
  basePath: string;
  selected?: Competition;
  /** Competições a mostrar no filtro. Por omissão, todas. */
  competitions?: Competition[];
  /** Outros parâmetros do URL a manter ao mudar de competição. */
  query?: Record<string, string | undefined>;
};

const PILL_BASE =
  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors";
const PILL_ACTIVE = "border-blue-600 bg-blue-600 text-white";
const PILL_IDLE =
  "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950";

function buildHref(
  basePath: string,
  query: Record<string, string | undefined>,
  competition?: Competition
) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }

  if (competition) params.set("competition", competition);

  const search = params.toString();

  return search ? `${basePath}?${search}` : basePath;
}

export function CompetitionFilter({
  basePath,
  selected,
  competitions,
  query = {},
}: CompetitionFilterProps) {
  const options = (
    Object.entries(COMPETITION_LABELS) as [Competition, string][]
  ).filter(([value]) => !competitions || competitions.includes(value));

  return (
    <nav aria-label="Filtrar por competição" className="flex flex-wrap gap-2">
      <Link
        href={buildHref(basePath, query)}
        className={`${PILL_BASE} ${!selected ? PILL_ACTIVE : PILL_IDLE}`}
      >
        Todas
      </Link>

      {options.map(([value, label]) => (
        <Link
          key={value}
          href={buildHref(basePath, query, value)}
          className={`${PILL_BASE} ${selected === value ? PILL_ACTIVE : PILL_IDLE}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
