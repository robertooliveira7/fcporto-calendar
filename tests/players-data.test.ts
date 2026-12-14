import { describe, expect, it } from "vitest";
import { FIXTURES } from "@/data/2026-27/fixtures";
import { PLAYERS } from "@/data/2026-27/players";
import { findPlayer, normalizeName } from "@/lib/players";

// Estes testes protegem o plantel e os nomes escritos à mão nos jogos
// (marcadores, assistências e lista de jogadores) contra gralhas.
describe("plantel (players.ts)", () => {
    it("ids são únicos e os números de camisola não se repetem entre ativos", () => {
    const ids = PLAYERS.map((player) => player.id);
    // Jogadores que já saíram podem ter o número de outro (ex.: o 6).
    const numbers = PLAYERS.filter((player) => player.active !== false).map(
      (player) => player.number
    );

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it("nomes e alias não se repetem entre jogadores", () => {
    const keys = PLAYERS.flatMap((player) =>
      [player.name, ...(player.aliases ?? [])].map(normalizeName)
    );

    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("nomes nos jogos (fixtures.ts)", () => {
  function unknownNames(names: string[]) {
    return names.filter((name) => !findPlayer(PLAYERS, name));
  }

  it("os marcadores do FC Porto existem no plantel", () => {
    const unknown = FIXTURES.flatMap((match) =>
      unknownNames(
        match.goals
          .filter((goal) => goal.team === "fc-porto" && !/\((ag|autogolo)\)/i.test(goal.scorer))
          .map((goal) => goal.scorer)
      ).map((name) => `${name} (${match.id})`)
    );

    expect(unknown, `Marcadores fora do plantel: ${unknown.join(", ")}`).toEqual([]);
  });

  it("os assistentes existem no plantel", () => {
    const unknown = FIXTURES.flatMap((match) =>
      unknownNames(
        match.goals.flatMap((goal) => (goal.assist ? [goal.assist] : []))
      ).map((name) => `${name} (${match.id})`)
    );

    expect(unknown, `Assistentes fora do plantel: ${unknown.join(", ")}`).toEqual([]);
  });

  it("as listas de jogadores usam nomes do plantel, sem repetidos", () => {
    for (const match of FIXTURES) {
      const played = match.played ?? [];
      const unknown = unknownNames(played);

      expect(unknown, `${match.id}: fora do plantel: ${unknown.join(", ")}`).toEqual([]);

      const ids = played.map((name) => findPlayer(PLAYERS, name)?.id);

      expect(new Set(ids).size, `${match.id}: jogador repetido`).toBe(ids.length);
    }
  });
});
