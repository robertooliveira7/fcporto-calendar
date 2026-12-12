import { describe, expect, it } from "vitest";
import { computeTeamStats } from "@/lib/team-stats";
import { makeMatch } from "./helpers";

function finished(
  id: string,
  fcPorto: number,
  opponent: number,
  overrides = {}
) {
  return makeMatch({
    id,
    status: "finished",
    score: { fcPorto, opponent },
    ...overrides,
  });
}

describe("computeTeamStats", () => {
  it("devolve zeros quando não há jogos terminados", () => {
    const stats = computeTeamStats([]);

    expect(stats.played).toBe(0);
    expect(stats.winRate).toBe(0);
    expect(stats.goalsForPerMatch).toBe(0);
    expect(stats.form).toEqual([]);
  });

  it("conta vitórias, empates, derrotas e golos", () => {
    const stats = computeTeamStats([
      finished("a", 3, 0, { date: "2026-08-10T20:00:00Z" }),
      finished("b", 1, 1, { date: "2026-08-17T20:00:00Z" }),
      finished("c", 0, 2, { date: "2026-08-24T20:00:00Z" }),
    ]);

    expect(stats).toMatchObject({
      played: 3,
      wins: 1,
      draws: 1,
      losses: 1,
      goalsFor: 4,
      goalsAgainst: 3,
      goalDifference: 1,
      cleanSheets: 1,
      winRate: 33,
    });
  });

  it("ignora jogos por disputar, a decorrer ou sem resultado", () => {
    const stats = computeTeamStats([
      finished("a", 2, 0),
      makeMatch({ id: "b", status: "scheduled" }),
      makeMatch({ id: "c", status: "live", score: { fcPorto: 1, opponent: 0 } }),
      makeMatch({ id: "d", status: "finished", score: null }),
    ]);

    expect(stats.played).toBe(1);
  });

  it("um empate decidido nos penáltis conta como empate", () => {
    const stats = computeTeamStats([
      finished("a", 1, 1, { penaltyShootout: { fcPorto: 4, opponent: 2 } }),
    ]);

    expect(stats.draws).toBe(1);
    expect(stats.wins).toBe(0);
  });

  it("separa jogos em casa e fora", () => {
    const stats = computeTeamStats([
      finished("a", 2, 0, { venue: "home" }),
      finished("b", 0, 1, { venue: "away" }),
      finished("c", 1, 1, { venue: "neutral" }),
    ]);

    expect(stats.home).toMatchObject({ played: 1, wins: 1, goalsFor: 2 });
    expect(stats.away).toMatchObject({ played: 1, losses: 1, goalsAgainst: 1 });
    expect(stats.played).toBe(3);
  });

  it("filtra por competição", () => {
    const matches = [
      finished("a", 2, 0, { competition: "liga" }),
      finished("b", 0, 3, { competition: "champions-league" }),
    ];

    expect(computeTeamStats(matches, "liga").wins).toBe(1);
    expect(computeTeamStats(matches, "champions-league").losses).toBe(1);
    expect(computeTeamStats(matches).played).toBe(2);
  });

  it("a forma mostra os últimos 5 resultados, do mais antigo ao mais recente", () => {
    const stats = computeTeamStats([
      finished("g", 0, 1, { date: "2026-09-07T20:00:00Z" }),
      finished("a", 1, 0, { date: "2026-08-01T20:00:00Z" }),
      finished("b", 1, 0, { date: "2026-08-08T20:00:00Z" }),
      finished("c", 1, 1, { date: "2026-08-15T20:00:00Z" }),
      finished("d", 2, 0, { date: "2026-08-22T20:00:00Z" }),
      finished("e", 0, 0, { date: "2026-08-29T20:00:00Z" }),
      finished("f", 3, 1, { date: "2026-09-01T20:00:00Z" }),
    ]);

    expect(stats.form).toEqual(["D", "W", "D", "W", "L"]);
  });
});
