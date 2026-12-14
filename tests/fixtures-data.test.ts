import { describe, expect, it } from "vitest";
import { FIXTURES } from "@/data/2026-27/fixtures";

const COMPETITIONS = [
  "liga",
  "taca-portugal",
  "taca-liga",
  "champions-league",
  "supertaca",
];
const VENUES = ["home", "away", "neutral"];
const STATUSES = ["scheduled", "live", "finished", "postponed", "cancelled"];
const ISO_WITH_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/;

// Estes testes protegem os dados editados à mão em data/2026-27/fixtures.ts
// contra gralhas (ids repetidos, datas inválidas, valores que não existem...).
describe("dados manuais (fixtures.ts)", () => {
  it("todos os ids são únicos", () => {
    const ids = FIXTURES.map((match) => match.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("competição, local e estado têm valores válidos", () => {
    for (const match of FIXTURES) {
      expect(COMPETITIONS).toContain(match.competition);
      expect(VENUES).toContain(match.venue);
      expect(STATUSES).toContain(match.status);
    }
  });

  it("as datas, quando existem, são válidas e trazem o fuso horário", () => {
    for (const match of FIXTURES) {
      if (match.date === null) continue;

      expect(match.date).toMatch(ISO_WITH_OFFSET);
      expect(Number.isNaN(new Date(match.date).getTime())).toBe(false);
    }
  });

  // Na Liga, na Champions e na Taça da Liga, o estado e o resultado vêm da
  // API (dos dados manuais só se usam marcadores, estádio, nome do adversário
  // e data). Por isso só validamos o estado e o resultado na Taça de Portugal.
  it("Taça de Portugal: jogos terminados têm resultado", () => {
    for (const match of FIXTURES) {
      if (match.competition === "taca-portugal" && match.status === "finished") {
        expect(match.score, match.id).not.toBeNull();
      }
    }
  });

  // A Supertaça não tem API: o estado e o resultado são sempre manuais.
  it("Supertaça: jogos terminados têm resultado", () => {
    for (const match of FIXTURES) {
      if (match.competition === "supertaca" && match.status === "finished") {
        expect(match.score, match.id).not.toBeNull();
      }
    }
  });

  it("não há dois jogos da mesma competição, ronda e local", () => {
    const keys = FIXTURES.map(
      (match) => `${match.competition}|${match.round}|${match.venue}`
    );

    expect(new Set(keys).size).toBe(keys.length);
  });

  it("Taça de Portugal: os marcadores só existem em jogos a decorrer ou terminados", () => {
    for (const match of FIXTURES) {
      if (match.competition === "taca-portugal" && match.goals.length > 0) {
        expect(["live", "finished"], match.id).toContain(match.status);
      }
    }
  });
});
