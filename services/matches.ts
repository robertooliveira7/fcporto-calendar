import { FIXTURES } from "@/data/2026-27/fixtures";
import { getTacaPortugalFixtures } from "@/services/fpf";
import {
  getChampionsMatches,
  getLigaMatches,
} from "@/services/football-data";
import { getTacaLigaMatch } from "@/services/liga-portugal";
import type { Competition, Match } from "@/types/match";

function getManualMatches(competition: Competition): Match[] {
  return FIXTURES.filter((match) => match.competition === competition);
}

/**
 * Tenta carregar os dados de uma fonte externa. Se falhar (API em baixo,
 * limite de pedidos, site com HTML diferente...), regista o erro e devolve
 * os dados manuais, para que o site e o calendário .ics continuem a funcionar.
 */
async function withManualFallback(
  label: string,
  load: () => Promise<Match[]>,
  fallback: Match[]
): Promise<Match[]> {
  try {
    return await load();
  } catch (error) {
    console.error(
      `[fixtures] ${label} indisponível, a usar dados manuais:`,
      error
    );

    return fallback;
  }
}

/**
 * Procura, nos dados manuais, o jogo que corresponde a um jogo da API.
 *
 * Um jogo corresponde se tiver a mesma ronda e o mesmo local (casa/fora).
 * Se houver vários candidatos (por exemplo a ida e a volta de uma
 * eliminatória), escolhe-se o que tiver a data mais próxima. Se continuar
 * a haver dúvida, não se junta nada: é preferível mostrar o jogo da API
 * sem dados manuais a juntar golos ou estádio de outro jogo.
 */
function findManualMatch(
  automaticMatch: Match,
  manualMatches: Match[],
  usedManualIds: Set<string>
): Match | undefined {
  const candidates = manualMatches.filter(
    (manualMatch) =>
      !usedManualIds.has(manualMatch.id) &&
      manualMatch.round === automaticMatch.round &&
      manualMatch.venue === automaticMatch.venue
  );

  if (candidates.length <= 1) {
    return candidates[0];
  }

  if (!automaticMatch.date) {
    return undefined;
  }

  const automaticTime = new Date(automaticMatch.date).getTime();

  const ranked = candidates
    .flatMap((manualMatch) =>
      manualMatch.date
        ? [
            {
              manualMatch,
              distance: Math.abs(
                new Date(manualMatch.date).getTime() - automaticTime
              ),
            },
          ]
        : []
    )
    .sort((a, b) => a.distance - b.distance);

  if (ranked.length === 0) {
    return undefined;
  }

  if (ranked.length > 1 && ranked[0].distance === ranked[1].distance) {
    return undefined;
  }

  return ranked[0].manualMatch;
}

function mergeAutomaticMatchesWithManualData(
  automaticMatches: Match[],
  competition: Competition
): Match[] {
  const manualMatches = getManualMatches(competition);
  const usedManualIds = new Set<string>();

  return automaticMatches.map((automaticMatch) => {
    const manualMatch = findManualMatch(
      automaticMatch,
      manualMatches,
      usedManualIds
    );

    if (!manualMatch) {
      const hasSameRound = manualMatches.some(
        (candidate) =>
          !usedManualIds.has(candidate.id) &&
          candidate.round === automaticMatch.round
      );

      if (hasSameRound) {
        console.warn(
          `[fixtures] Jogo da API sem correspondência manual (${competition}, ${automaticMatch.round}, ${automaticMatch.opponent}). Confirma o local e a data nos dados manuais.`
        );
      }

      return automaticMatch;
    }

    usedManualIds.add(manualMatch.id);

    return {
      ...automaticMatch,
      // Mantemos IDs estáveis.
      id: manualMatch.id,
      // Mantemos o nome editorial quando já existe.
      opponent: manualMatch.opponent,
      // A data manual confirmada tem prioridade sobre a data da API.
      date: manualMatch.date ?? automaticMatch.date,
      // Dados que continuam manuais.
      stadium:
        manualMatch.stadium || automaticMatch.stadium,
      goals: manualMatch.goals,
    };
  });
}

export async function getLigaFixtures(): Promise<Match[]> {
  return withManualFallback(
    "Liga (football-data.org)",
    async () =>
      mergeAutomaticMatchesWithManualData(
        await getLigaMatches(),
        "liga"
      ),
    getManualMatches("liga")
  );
}

export async function getChampionsFixtures(): Promise<Match[]> {
  return withManualFallback(
    "Liga dos Campeões (football-data.org)",
    async () =>
      mergeAutomaticMatchesWithManualData(
        await getChampionsMatches(),
        "champions-league"
      ),
    getManualMatches("champions-league")
  );
}

export async function getTacaLigaFixtures(): Promise<Match[]> {
  const manualMatches = getManualMatches("taca-liga");

  return withManualFallback(
    "Taça da Liga (ligaportugal.pt)",
    async () => {
      const automaticMatch = await getTacaLigaMatch();

      return manualMatches.map((manualMatch) => {
        // Mantemos os dados automáticos dos quartos de final.
        if (manualMatch.round !== automaticMatch.round) {
          return manualMatch;
        }

        return {
          ...automaticMatch,

          // Mantemos os dados editoriais e manuais.
          id: manualMatch.id,
          opponent: manualMatch.opponent,
          stadium:
            manualMatch.stadium || automaticMatch.stadium,
          goals: manualMatch.goals,
        };
      });
    },
    manualMatches
  );
}

export async function getAllFixtures(): Promise<Match[]> {
  // Cada fonte já trata os seus próprios erros, por isso uma falha
  // numa competição não afeta as restantes.
  const [
    ligaFixtures,
    championsFixtures,
    tacaLigaFixtures,
    tacaPortugalFixtures,
  ] = await Promise.all([
    getLigaFixtures(),
    getChampionsFixtures(),
    getTacaLigaFixtures(),
    getTacaPortugalFixtures(),
  ]);

  return [
    ...ligaFixtures,
    ...championsFixtures,
    ...tacaLigaFixtures,
    ...tacaPortugalFixtures,
  ].sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;

    return (
      new Date(a.date).getTime() -
      new Date(b.date).getTime()
    );
  });
}
