import { describe, expect, it } from "vitest";
import {
  getChampionsRound,
  getLigaRound,
  mapApiMatch,
  mapFootballDataStatus,
} from "@/services/football-data";
import { makeApiMatch, makeTeam } from "./helpers";

const LIGA_MAPPING = {
  idPrefix: "liga-api",
  competition: "liga",
  getRound: getLigaRound,
} as const;

describe("mapFootballDataStatus", () => {
  it("converte os estados da API", () => {
    expect(mapFootballDataStatus("FINISHED")).toBe("finished");
    expect(mapFootballDataStatus("IN_PLAY")).toBe("live");
    expect(mapFootballDataStatus("PAUSED")).toBe("live");
    expect(mapFootballDataStatus("POSTPONED")).toBe("postponed");
    expect(mapFootballDataStatus("CANCELLED")).toBe("cancelled");
    expect(mapFootballDataStatus("TIMED")).toBe("scheduled");
    expect(mapFootballDataStatus("SCHEDULED")).toBe("scheduled");
  });
});

describe("rondas", () => {
  it("Liga: usa a jornada ou, sem ela, o nome da competição", () => {
    expect(getLigaRound(makeApiMatch({ matchday: 12 }))).toBe("Jornada 12");
    expect(getLigaRound(makeApiMatch({ matchday: null }))).toBe("Liga");
  });

  it("Champions: fase de liga usa a jornada", () => {
    expect(getChampionsRound(makeApiMatch({ stage: "LEAGUE_STAGE", matchday: 5 }))).toBe("Jornada 5");
    expect(getChampionsRound(makeApiMatch({ matchday: 3 }))).toBe("Jornada 3");
    expect(getChampionsRound(makeApiMatch({ matchday: null }))).toBe("Liga dos Campeões");
  });

  it("Champions: a fase a eliminar usa o nome da fase, mesmo com jornada", () => {
    expect(getChampionsRound(makeApiMatch({ stage: "PLAYOFFS", matchday: 9 }))).toBe("Play-off");
    expect(getChampionsRound(makeApiMatch({ stage: "LAST_16", matchday: 11 }))).toBe("Oitavos de final");
    expect(getChampionsRound(makeApiMatch({ stage: "QUARTER_FINALS", matchday: null }))).toBe("Quartos de final");
    expect(getChampionsRound(makeApiMatch({ stage: "SEMI_FINALS", matchday: 1 }))).toBe("Meias-finais");
    expect(getChampionsRound(makeApiMatch({ stage: "FINAL", matchday: null }))).toBe("Final");
  });
});

describe("mapApiMatch", () => {
  it("jogo em casa: resultado, local e estádio do ponto de vista do FC Porto", () => {
    const match = mapApiMatch(makeApiMatch(), LIGA_MAPPING);

    expect(match.id).toBe("liga-api-1");
    expect(match.opponent).toBe("Sporting CP");
    expect(match.venue).toBe("home");
    expect(match.stadium).toBe("Estádio do Dragão");
    expect(match.score).toEqual({ fcPorto: 2, opponent: 0 });
    expect(match.status).toBe("finished");
    expect(match.round).toBe("Jornada 12");
    expect(match.competition).toBe("liga");
  });

  it("jogo fora: inverte o resultado e não preenche o estádio", () => {
    const match = mapApiMatch(
      makeApiMatch({
        homeTeam: makeTeam(712, "Santa Clara"),
        awayTeam: makeTeam(503, "FC Porto"),
        score: { fullTime: { home: 1, away: 3 } },
      }),
      LIGA_MAPPING
    );

    expect(match.opponent).toBe("Santa Clara");
    expect(match.venue).toBe("away");
    expect(match.stadium).toBe("");
    expect(match.score).toEqual({ fcPorto: 3, opponent: 1 });
  });

  it("sem resultado, o score fica a null", () => {
    const match = mapApiMatch(
      makeApiMatch({ status: "TIMED", score: { fullTime: { home: null, away: null } } }),
      LIGA_MAPPING
    );

    expect(match.score).toBeNull();
    expect(match.status).toBe("scheduled");
  });

  it("jogo agendado à meia-noite UTC fica com a data por definir", () => {
    const match = mapApiMatch(
      makeApiMatch({ status: "SCHEDULED", utcDate: "2027-01-10T00:00:00Z" }),
      LIGA_MAPPING
    );

    expect(match.date).toBeNull();
  });

  it("jogo com hora confirmada mantém a data", () => {
    const match = mapApiMatch(
      makeApiMatch({ status: "TIMED", utcDate: "2027-01-10T20:30:00Z" }),
      LIGA_MAPPING
    );

    expect(match.date).toBe("2027-01-10T20:30:00Z");
  });

  it("usa o emblema local do Alverca", () => {
    const match = mapApiMatch(
      makeApiMatch({ awayTeam: makeTeam(7822, "FC Alverca") }),
      LIGA_MAPPING
    );

    expect(match.opponentCrest).toBe("/logos/alverca.png");
  });

  it("usa o prefixo e a competição indicados (Champions)", () => {
    const match = mapApiMatch(makeApiMatch({ id: 99, stage: "LAST_16" }), {
      idPrefix: "champions-api",
      competition: "champions-league",
      getRound: getChampionsRound,
    });

    expect(match.id).toBe("champions-api-99");
    expect(match.competition).toBe("champions-league");
    expect(match.round).toBe("Oitavos de final");
  });
});
