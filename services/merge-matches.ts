import type { Match } from "@/types/match";

/**
 * Procura, nos dados manuais, o jogo que corresponde a um jogo da API.
 *
 * Um jogo corresponde se tiver a mesma ronda e o mesmo local (casa ou fora).
 * Se houver vários candidatos (por exemplo a ida e a volta de uma
 * eliminatória), escolhe-se o que tiver a data mais próxima. Se continuar
 * a haver dúvida, não se junta nada: é preferível mostrar o jogo da API
 * sem dados manuais a juntar golos ou estádio de outro jogo.
 */
export function findManualMatch(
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

/**
 * Junta os jogos vindos da API com os dados manuais (golos, estádio,
 * nome do adversário e data confirmada). Só devolve jogos da API.
 */
export function mergeAutomaticMatchesWithManualData(
  automaticMatches: Match[],
  manualMatches: Match[],
  label: string
): Match[] {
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
          `[fixtures] Jogo da API sem correspondência manual (${label}, ${automaticMatch.round}, ${automaticMatch.opponent}). Confirma o local e a data nos dados manuais.`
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
      stadium: manualMatch.stadium || automaticMatch.stadium,
      goals: manualMatch.goals,
    };
  });
}
