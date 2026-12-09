import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLigaStandings } from "@/services/football-data";
import { makeTeam } from "./helpers";

function makeRow(position: number, id: number, name: string) {
  return {
    position,
    team: makeTeam(id, name),
    playedGames: 10,
    won: 7,
    draw: 2,
    lost: 1,
    goalsFor: 20,
    goalsAgainst: 8,
    goalDifference: 12,
    points: 23,
  };
}

describe("getLigaStandings", () => {
  beforeEach(() => {
    vi.stubEnv("FOOTBALL_DATA_API_TOKEN", "token-de-teste");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("inclui o emblema de cada clube, com o do Alverca local", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          standings: [
            {
              type: "TOTAL",
              table: [
                makeRow(1, 503, "FC Porto"),
                makeRow(2, 7822, "FC Alverca"),
              ],
            },
          ],
        }),
      })
    );

    const standings = await getLigaStandings();

    expect(standings[0].crest).toBe("https://crests.example/503.png");
    expect(standings[1].crest).toBe("/logos/alverca.png");
  });

  it("devolve lista vazia se a API falhar", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 429 })
    );

    expect(await getLigaStandings()).toEqual([]);
  });
});
