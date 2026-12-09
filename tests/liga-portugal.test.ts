import { describe, expect, it } from "vitest";
import {
  buildTacaLigaDate,
  lisbonLocalTimeToUtcIso,
  parseTacaLigaMatchPage,
} from "@/services/liga-portugal";

describe("lisbonLocalTimeToUtcIso", () => {
  it("no inverno a hora de Lisboa coincide com UTC", () => {
    expect(lisbonLocalTimeToUtcIso(2027, 1, 7, 20, 45)).toBe("2027-01-07T20:45:00Z");
  });

  it("no verão a hora de Lisboa está 1 hora à frente de UTC", () => {
    expect(lisbonLocalTimeToUtcIso(2026, 7, 10, 20, 0)).toBe("2026-07-10T19:00:00Z");
  });

  it("trata corretamente os dias da mudança de hora", () => {
    // 2027: a hora de verão começa a 28 de março, às 01:00 UTC.
    expect(lisbonLocalTimeToUtcIso(2027, 3, 28, 0, 30)).toBe("2027-03-28T00:30:00Z");
    expect(lisbonLocalTimeToUtcIso(2027, 3, 28, 3, 0)).toBe("2027-03-28T02:00:00Z");
    // 2026: a hora de verão acaba a 25 de outubro.
    expect(lisbonLocalTimeToUtcIso(2026, 10, 24, 20, 0)).toBe("2026-10-24T19:00:00Z");
    expect(lisbonLocalTimeToUtcIso(2026, 10, 26, 20, 0)).toBe("2026-10-26T20:00:00Z");
  });
});

describe("buildTacaLigaDate", () => {
  it("assume o ano da época quando o texto não o traz", () => {
    expect(buildTacaLigaDate("20 dez", "20h45")).toBe("2026-12-20T20:45:00Z");
    expect(buildTacaLigaDate("7 jan", "20h45")).toBe("2027-01-07T20:45:00Z");
  });

  it("usa o ano do texto quando existe", () => {
    expect(buildTacaLigaDate("7 jan 2027", "20h45")).toBe("2027-01-07T20:45:00Z");
  });

  it("converte a hora de verão", () => {
    expect(buildTacaLigaDate("14 abr", "21h00")).toBe("2027-04-14T20:00:00Z");
  });

  it("devolve null quando a data ou a hora não são reconhecidas", () => {
    expect(buildTacaLigaDate("14 xxx", "21h00")).toBeNull();
    expect(buildTacaLigaDate("14 dez", "")).toBeNull();
  });
});

describe("parseTacaLigaMatchPage", () => {
  const homeBlock = `<div class="match_header_info_club match_header_info_home"><a class="club_name_label" href="#">FC Porto</a><img src="https://exemplo.pt/porto.png" alt="FC Porto"></div><div class="match_header_info_result">`;
  const awayBlock = `<div class="match_header_info_club match_header_info_away"><a class="club_name_label" href="#">Sporting CP</a><img src="https://exemplo.pt/scp.png" alt="Sporting CP"></div></section>`;
  const dateBlock = `<div class="container-date"><span>7 jan 2027</span></div>`;

  it("jogo agendado: lê equipas, data, hora e emblemas", () => {
    const html = `${homeBlock}</div>${awayBlock}${dateBlock}<div class="match-item-row-score no_info"><div>20h45</div></div>`;

    expect(parseTacaLigaMatchPage(html)).toEqual({
      homeTeam: "FC Porto",
      awayTeam: "Sporting CP",
      dateLabel: "7 jan 2027",
      time: "20h45",
      homeCrest: "https://exemplo.pt/porto.png",
      awayCrest: "https://exemplo.pt/scp.png",
      homeScore: null,
      awayScore: null,
      status: "scheduled",
    });
  });

  it("jogo terminado: lê o resultado", () => {
    const html = `${homeBlock}</div>${awayBlock}${dateBlock}<div class="match-item-row-score"><div>2 - 1</div></div>`;
    const data = parseTacaLigaMatchPage(html);

    expect(data.status).toBe("finished");
    expect(data.homeScore).toBe(2);
    expect(data.awayScore).toBe(1);
  });

  it("lança um erro claro quando a página tem outra estrutura", () => {
    expect(() => parseTacaLigaMatchPage("<html></html>")).toThrow(
      "Não foi possível extrair os dados do jogo da Taça da Liga."
    );
  });
});
