import { CompetitionHeader } from "@/components/competitions/CompetitionHeader";
import { MatchCard } from "@/components/match/MatchCard";
import { getSupertacaFixtures } from "@/services/matches";

export default function SupertacaPage() {
  const matches = getSupertacaFixtures();

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <CompetitionHeader
        competition="supertaca"
        title="Supertaça"
        description="Supertaça Cândido de Oliveira 2026."
      />

      {matches.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-sm text-slate-500">
          Ainda não há jogos da Supertaça.
        </p>
      ) : (
        <div className="mt-8 grid gap-4">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </main>
  );
}
