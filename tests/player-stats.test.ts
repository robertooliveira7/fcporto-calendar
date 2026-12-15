import { describe, expect, it } from "vitest";
import { computePlayerStats, sortPlayers } from "@/lib/player-stats";
import type { Goal } from "@/types/match";
import type { Player } from "@/types/player";
import { makeMatch } from "./helpers";

const ROSTER: Player[] = [
  { id: "veiga", name: "Gabri Veiga", number: 10, position: "MED", aliases: ["Gabriel Veiga"] },
  { id: "samu", name: "Samu", number: 9, position: "AVA" },
  { id: "pepe", name: "Pepê", number: 11, position: "AVA" },
  { id: "costa", name: "Diogo Costa", number: 99, position: "GR" },
  { id: "mora", name: "Rodrigo Mora", number: 86, position: "MED", active: false },
];

function goal(scorer: string, assist?: string, team: Goal["team"] = "fc-porto"): Goal {
  return { team, scorer, minute: "10", penalty: false, ...(assist ? { assist } : {}) };
}

function find(result: ReturnType<typeof computePlayerStats>, id: string) {
  return result.players.find((player) => player.id === id);
}

describe("computePlayerStats", () => {
  it("conta golos e assistências, mesmo sem lista de jogadores", () => {
    const result = computePlayerStats(
      [makeMatch({ goals: [goal("Samu", "Pepê"), goal("Gabri Veiga")] })],
      ROSTER
    );

    expect(find(result, "samu")).toMatchObject({ goals: 1, assists: 0, games: 0 });
    expect(find(result, "pepe")).toMatchObject({ goals: 0, assists: 1 });
    expect(find(result, "veiga")?.goals).toBe(1);
    expect(result.matchesWithLineup).toBe(0);
  });

  it("conta os jogos só onde há lista de jogadores", () => {
    const result = computePlayerStats(
      [
        makeMatch({ id: "a", played: ["Diogo Costa", "Samu"] }),
        makeMatch({ id: "b", played: ["Diogo Costa"] }),
        makeMatch({ id: "c" }),
      ],
      ROSTER
    );

    expect(find(result, "costa")?.games).toBe(2);
    expect(find(result, "samu")?.games).toBe(1);
    expect(result.matchesWithLineup).toBe(2);
  });

  it("um marcador ou assistente conta como tendo jogado, sem duplicar", () => {
    const result = computePlayerStats(
      [
        makeMatch({
          played: ["Samu"],
          goals: [goal("Samu", "Pepê"), goal("Samu")],
        }),
      ],
      ROSTER
    );

    expect(find(result, "samu")).toMatchObject({ games: 1, goals: 2 });
    expect(find(result, "pepe")).toMatchObject({ games: 1, assists: 1 });
  });

  it("reconhece alias, acentos e maiúsculas", () => {
    const result = computePlayerStats(
      [makeMatch({ goals: [goal("gabriel veiga", "PEPE")] })],
      ROSTER
    );

    expect(find(result, "veiga")?.goals).toBe(1);
    expect(find(result, "pepe")?.assists).toBe(1);
  });

  it("ignora golos do adversário e autogolos", () => {
    const result = computePlayerStats(
      [
        makeMatch({
          goals: [
            goal("Fulano", undefined, "opponent"),
            goal("Beltrano (ag)"),
            goal("Outro (autogolo)"),
          ],
        }),
      ],
      ROSTER
    );

    expect(result.players).toEqual([]);
    expect(result.unknownNames).toEqual([]);
  });

  it("devolve os nomes que não estão no plantel", () => {
    const result = computePlayerStats(
      [makeMatch({ goals: [goal("Desconhecido")], played: ["Outro", "Samu"] })],
      ROSTER
    );

    expect(result.unknownNames).toEqual(["Desconhecido", "Outro"]);
    expect(find(result, "samu")?.games).toBe(1);
  });

  it("filtra por competição", () => {
    const matches = [
      makeMatch({ id: "a", competition: "liga", goals: [goal("Samu")] }),
      makeMatch({ id: "b", competition: "champions-league", goals: [goal("Samu"), goal("Samu")] }),
    ];

    expect(find(computePlayerStats(matches, ROSTER, "liga"), "samu")?.goals).toBe(1);
    expect(find(computePlayerStats(matches, ROSTER), "samu")?.goals).toBe(3);
  });

  it("não mostra jogadores sem jogos, golos nem assistências", () => {
    const result = computePlayerStats([makeMatch({ played: ["Samu"] })], ROSTER);

    expect(result.players.map((player) => player.id)).toEqual(["samu"]);
  });
});

function find2(list: ReturnType<typeof computePlayerStats>["players"], id: string) {
  return list.find((player) => player.id === id)!;
}

describe("sortPlayers", () => {
  const players = computePlayerStats(
    [
      makeMatch({
        played: ["Samu", "Pepê", "Gabri Veiga", "Diogo Costa"],
        goals: [goal("Samu", "Pepê"), goal("Samu"), goal("Gabri Veiga", "Pepê")],
      }),
      makeMatch({ id: "b", played: ["Diogo Costa", "Gabri Veiga"] }),
    ],
    ROSTER
  ).players;

  it("ordena por golos", () => {
    expect(sortPlayers(players, "goals").map((p) => p.id).slice(0, 2)).toEqual(["samu", "veiga"]);
  });

  it("ordena por assistências", () => {
    expect(sortPlayers(players, "assists")[0].id).toBe("pepe");
  });

  it("ordena por jogos e desempata por golos", () => {
    // Costa e Veiga têm 2 jogos; Veiga tem 1 golo.
    expect(sortPlayers(players, "games").map((p) => p.id).slice(0, 2)).toEqual(["veiga", "costa"]);
  });

  it("ordena por participações em golos (golos + assistências)", () => {
    // Samu: 2 golos; Pepê: 2 assistências; Veiga: 1 golo + 0 assistências.
    const ordered = sortPlayers(players, "contributions");

    expect(find2(players, "samu").contributions).toBe(2);
    expect(find2(players, "pepe").contributions).toBe(2);
    // Empate entre Samu e Pepê: desempata por golos.
    expect(ordered.map((p) => p.id).slice(0, 3)).toEqual(["samu", "pepe", "veiga"]);
  });

  it("quem já saiu do clube fica sempre no fim, seja qual for a ordenação", () => {
    const withMora = computePlayerStats(
      [
        makeMatch({
          played: ["Samu", "Rodrigo Mora"],
          goals: [goal("Rodrigo Mora"), goal("Rodrigo Mora"), goal("Rodrigo Mora")],
        }),
      ],
      ROSTER
    ).players;

    for (const sort of ["contributions", "goals", "assists", "games"] as const) {
      expect(sortPlayers(withMora, sort).at(-1)?.id).toBe("mora");
    }

    expect(find2(withMora, "mora").active).toBe(false);
    expect(find2(withMora, "samu").active).toBe(true);
  });

  it("não altera a lista original", () => {
    const ids = players.map((p) => p.id);

    sortPlayers(players, "games");

    expect(players.map((p) => p.id)).toEqual(ids);
  });
});
