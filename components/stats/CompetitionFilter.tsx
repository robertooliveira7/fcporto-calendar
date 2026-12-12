import Link from "next/link";

import { COMPETITION_LABELS } from "@/constants/competitions";
import type { Competition } from "@/types/match";

type CompetitionFilterProps = {
  basePath: string;
  selected?: Competition;
};

const PILL_BASE =
  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors";
const PILL_ACTIVE = "border-blue-600 bg-blue-600 text-white";
const PILL_IDLE =
  "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950";

export function CompetitionFilter({
  basePath,
  selected,
}: CompetitionFilterProps) {
  const competitions = Object.entries(COMPETITION_LABELS) as [
    Competition,
    string,
  ][];

  return (
    <nav aria-label="Filtrar por competição" className="flex flex-wrap gap-2">
      <Link
        href={basePath}
        className={`${PILL_BASE} ${!selected ? PILL_ACTIVE : PILL_IDLE}`}
      >
        Todas
      </Link>

      {competitions.map(([value, label]) => (
        <Link
          key={value}
          href={`${basePath}?competition=${value}`}
          className={`${PILL_BASE} ${selected === value ? PILL_ACTIVE : PILL_IDLE}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
