import { describe, expect, it, vi } from "vitest";
import {
  findManualMatch,
  mergeAutomaticMatchesWithManualData,
} from "@/services/merge-matches";
import { makeMatch } from "./helpers";

const ids = (matches: { id: string }[]) => matches.map((match) => match.id);

describe("mergeAutomaticMatchesWithManualData", () => {
  it("junta golos, estádio e id manual a um jogo da API", () => {
    const manual = [
      makeMatch({
        id: "manual-j5",
        round: "Jornada 5",
        stadium: "Estádio do Dragão",
        goals: [{ team: "fc-porto", scorer: "Samu", minute: "17", penalty: false }],
      }),
    ];
    const automatic = [
      makeMatch({ id: "api-1", round: "Jornada 5", opponent: "Nome da API" }),
    ];

    const [merged] = mergeAutomaticMatchesWithManualData(automatic, manual, "liga");

    expect(merged.id).toBe("manual-j5");
    expect(merged.stadium).toBe("Estádio do Dragão");
    expect(merged.goals).toHaveLength(1);
  });

  it("mantém o nome do adversário dos dados manuais", () => {
    const manual = [makeMatch({ id: "m", opponent: "Sporting CP", round: "Jornada 12" })];
    const automatic = [makeMatch({ id: "a", opponent: "Sporting", round: "Jornada 12" })];

    expect(mergeAutomaticMatchesWithManualData(automatic, manual, "liga")[0].opponent).toBe(
      "Sporting CP"
    );
  });

  it("a data manual tem prioridade sobre a da API", () => {
    const manual = [makeMatch({ id: "m", round: "Jornada 17", date: "2027-01-10T20:30:00+00:00" })];
    const automatic = [makeMatch({ id: "a", round: "Jornada 17", date: "2027-01-10T00:00:00Z" })];

    expect(mergeAutomaticMatchesWithManualData(automatic, manual, "liga")[0].date).toBe(
      "2027-01-10T20:30:00+00:00"
    );
  });

  it("usa a data da API quando a data manual está por definir", () => {
    const manual = [makeMatch({ id: "m", round: "Jornada 17", date: null })];
    const automatic = [makeMatch({ id: "a", round: "Jornada 17", date: "2027-01-10T20:30:00Z" })];

    expect(mergeAutomaticMatchesWithManualData(automatic, manual, "liga")[0].date).toBe(
      "2027-01-10T20:30:00Z"
    );
  });

  it("jogos da API sem jogo manual ficam como estão", () => {
    const automatic = [makeMatch({ id: "api-9", round: "Jornada 9" })];

    expect(ids(mergeAutomaticMatchesWithManualData(automatic, [], "liga"))).toEqual(["api-9"]);
  });

  it("ida e volta da mesma ronda recebem cada uma os seus dados", () => {
    const manual = [
      makeMatch({ id: "ida", round: "Oitavos de final", venue: "away", date: "2027-03-10T20:00:00Z", stadium: "Fora" }),
      makeMatch({ id: "volta", round: "Oitavos de final", venue: "home", date: "2027-03-17T20:00:00Z", stadium: "Dragão" }),
    ];
    const automatic = [
      makeMatch({ id: "api-volta", round: "Oitavos de final", venue: "home", date: "2027-03-17T20:00:00Z" }),
      makeMatch({ id: "api-ida", round: "Oitavos de final", venue: "away", date: "2027-03-10T20:00:00Z" }),
    ];

    const merged = mergeAutomaticMatchesWithManualData(automatic, manual, "champions-league");

    expect(ids(merged)).toEqual(["volta", "ida"]);
    expect(merged.map((match) => match.stadium)).toEqual(["Dragão", "Fora"]);
  });

  it("não usa dados de um jogo com local diferente", () => {
    const manual = [makeMatch({ id: "ida", round: "Oitavos de final", venue: "away" })];
    const automatic = [makeMatch({ id: "api-volta", round: "Oitavos de final", venue: "home" })];

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const merged = mergeAutomaticMatchesWithManualData(automatic, manual, "champions-league");

    expect(ids(merged)).toEqual(["api-volta"]);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("o mesmo jogo manual não é usado duas vezes", () => {
    const manual = [makeMatch({ id: "m", round: "Jornada 5" })];
    const automatic = [
      makeMatch({ id: "a1", round: "Jornada 5" }),
      makeMatch({ id: "a2", round: "Jornada 5" }),
    ];

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(ids(mergeAutomaticMatchesWithManualData(automatic, manual, "liga"))).toEqual([
      "m",
      "a2",
    ]);

    warn.mockRestore();
  });
});

describe("findManualMatch", () => {
  it("com vários candidatos, escolhe o de data mais próxima", () => {
    const manual = [
      makeMatch({ id: "a", round: "Jornada 3", date: "2026-10-01T20:00:00Z" }),
      makeMatch({ id: "b", round: "Jornada 3", date: "2026-10-29T20:00:00Z" }),
    ];
    const automatic = makeMatch({ round: "Jornada 3", date: "2026-10-28T20:00:00Z" });

    expect(findManualMatch(automatic, manual, new Set())?.id).toBe("b");
  });

  it("com vários candidatos sem datas, não junta nada", () => {
    const manual = [
      makeMatch({ id: "a", round: "Jornada 3", date: null }),
      makeMatch({ id: "b", round: "Jornada 3", date: null }),
    ];

    expect(findManualMatch(makeMatch({ round: "Jornada 3" }), manual, new Set())).toBeUndefined();
  });

  it("com vários candidatos e a API sem data, não junta nada", () => {
    const manual = [
      makeMatch({ id: "a", round: "Jornada 3", date: "2026-10-01T20:00:00Z" }),
      makeMatch({ id: "b", round: "Jornada 3", date: "2026-10-29T20:00:00Z" }),
    ];

    expect(
      findManualMatch(makeMatch({ round: "Jornada 3", date: null }), manual, new Set())
    ).toBeUndefined();
  });

  it("ignora jogos manuais já usados", () => {
    const manual = [makeMatch({ id: "a", round: "Jornada 3" })];

    expect(findManualMatch(makeMatch({ round: "Jornada 3" }), manual, new Set(["a"]))).toBeUndefined();
  });
});
