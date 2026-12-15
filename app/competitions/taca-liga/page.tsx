import { CompetitionHeader } from "@/components/competitions/CompetitionHeader";
import { MatchCard } from "@/components/match/MatchCard";
import { getTacaLigaFixtures } from "@/services/matches";

export default async function TacaLigaPage() {
  const matches = await getTacaLigaFixtures();

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <CompetitionHeader
        competition="taca-liga"
        title="Taça da Liga"
        description="Percurso do FC Porto na Taça da Liga 2026/27."
      />

      <div className="mt-8 grid gap-4">
        {matches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    </main>
  );
}
