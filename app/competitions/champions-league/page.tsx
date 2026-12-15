import { CompetitionHeader } from "@/components/competitions/CompetitionHeader";
import { FixturesList } from "@/components/match/FixturesList";
import { ChampionsStandingsPreview } from "@/components/standings/ChampionsStandingsPreview";
import { getChampionsStandings } from "@/services/football-data";
import { getChampionsFixtures } from "@/services/matches";

export default async function ChampionsLeaguePage() {
  const [standings, championsFixtures] = await Promise.all([
    getChampionsStandings(),
    getChampionsFixtures(),
  ]);

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <CompetitionHeader
        competition="champions-league"
        title="Liga dos Campeões"
        description="Jogos e classificação do FC Porto na Liga dos Campeões 2026/27."
      />

      <div className="mt-10">
        <ChampionsStandingsPreview standings={standings} showAll />
      </div>

      <div className="mt-12">
        <FixturesList
          matches={championsFixtures}
          showCompetitionFilter={false}
        />
      </div>
    </main>
  );
}