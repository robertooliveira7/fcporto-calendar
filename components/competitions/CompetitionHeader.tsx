import { CompetitionLogo } from "@/components/competitions/CompetitionLogo";
import type { Competition } from "@/types/match";

type CompetitionHeaderProps = {
  competition: Competition;
  title: string;
  description: string;
};

export function CompetitionHeader({
  competition,
  title,
  description,
}: CompetitionHeaderProps) {
  return (
    <header>
      <div className="flex items-center gap-4">
        <CompetitionLogo competition={competition} size={48} />

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
      </div>

      <p className="mt-2 text-slate-600">{description}</p>
    </header>
  );
}
