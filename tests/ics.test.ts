import { describe, expect, it } from "vitest";
import {
  buildCalendar,
  createEvent,
  escapeIcsText,
  foldIcsLine,
  formatIcsDate,
  getIcsStatus,
  getMatchTitle,
} from "@/lib/ics";
import { makeMatch } from "./helpers";

const NOW = new Date("2026-12-01T10:00:00Z");
const bytes = (text: string) => new TextEncoder().encode(text).length;

describe("escapeIcsText", () => {
  it("escapa vírgulas, pontos e vírgulas, barras e mudanças de linha", () => {
    expect(escapeIcsText("a,b;c\\d\ne")).toBe("a\\,b\\;c\\\\d\\ne");
  });
});

describe("formatIcsDate", () => {
  it("converte para UTC no formato do calendário", () => {
    expect(formatIcsDate("2026-12-05T20:30:00+00:00")).toBe("20261205T203000Z");
  });

  it("respeita o fuso horário indicado (verão = UTC+1)", () => {
    expect(formatIcsDate("2026-08-09T17:00:00+01:00")).toBe("20260809T160000Z");
  });
});

describe("foldIcsLine", () => {
  it("não altera linhas curtas nem linhas com exatamente 75 bytes", () => {
    expect(foldIcsLine("SUMMARY:FC Porto")).toBe("SUMMARY:FC Porto");
    expect(foldIcsLine("X".repeat(75))).toBe("X".repeat(75));
  });

  it("parte linhas com mais de 75 bytes", () => {
    expect(foldIcsLine("X".repeat(76)).split("\r\n")).toHaveLength(2);
  });

  it("nenhuma parte passa os 75 bytes e as continuações começam com espaço", () => {
    const line = "DESCRIPTION:" + "Liga dos Campeões · Estádio do Dragão ".repeat(6);
    const parts = foldIcsLine(line).split("\r\n");

    expect(parts.every((part) => bytes(part) <= 75)).toBe(true);
    expect(parts.slice(1).every((part) => part.startsWith(" "))).toBe(true);
  });

  it("não corta caracteres acentuados ao meio", () => {
    const line = "DESCRIPTION:" + "ção·ã".repeat(40);

    expect(foldIcsLine(line).replace(/\r\n /g, "")).toBe(line);
  });
});

describe("getMatchTitle", () => {
  it("em casa, o FC Porto vem primeiro", () => {
    expect(getMatchTitle(makeMatch({ opponent: "Santa Clara", venue: "home" }))).toBe(
      "FC Porto vs Santa Clara"
    );
  });

  it("fora, o adversário vem primeiro", () => {
    expect(getMatchTitle(makeMatch({ opponent: "Santa Clara", venue: "away" }))).toBe(
      "Santa Clara vs FC Porto"
    );
  });

  it("marca jogos adiados e cancelados", () => {
    expect(getMatchTitle(makeMatch({ opponent: "X", status: "postponed" }))).toBe(
      "[ADIADO] FC Porto vs X"
    );
    expect(getMatchTitle(makeMatch({ opponent: "X", status: "cancelled" }))).toBe(
      "[CANCELADO] FC Porto vs X"
    );
  });
});

describe("getIcsStatus", () => {
  it("converte o estado do jogo para o estado do calendário", () => {
    expect(getIcsStatus(makeMatch({ status: "scheduled" }))).toBe("CONFIRMED");
    expect(getIcsStatus(makeMatch({ status: "finished" }))).toBe("CONFIRMED");
    expect(getIcsStatus(makeMatch({ status: "postponed" }))).toBe("TENTATIVE");
    expect(getIcsStatus(makeMatch({ status: "cancelled" }))).toBe("CANCELLED");
  });
});

describe("createEvent", () => {
  it("não cria evento para jogos sem data", () => {
    expect(createEvent(makeMatch({ date: null }), NOW)).toBeNull();
  });

  it("cria um evento com duração de 2 horas e UID estável", () => {
    const event = createEvent(
      makeMatch({ id: "liga-j13", date: "2026-12-05T20:30:00Z", stadium: "Estádio de São Miguel" }),
      NOW
    ) as string;

    expect(event).toContain("UID:liga-j13@fcporto-calendar");
    expect(event).toContain("DTSTART:20261205T203000Z");
    expect(event).toContain("DTEND:20261205T223000Z");
    expect(event).toContain("DTSTAMP:20261201T100000Z");
    expect(event).toContain("LOCATION:Estádio de São Miguel");
    expect(event).toContain("STATUS:CONFIRMED");
  });

  it("não inclui LOCATION quando não há estádio", () => {
    expect(createEvent(makeMatch({ stadium: "" }), NOW)).not.toContain("LOCATION");
  });

  it("todas as linhas respeitam o limite de 75 bytes, mesmo com nomes compridos", () => {
    const event = createEvent(
      makeMatch({ opponent: "Associação Desportiva e Cultural com um Nome Muito, Muito Comprido" }),
      NOW
    ) as string;

    expect(event.split("\r\n").every((line) => bytes(line) <= 75)).toBe(true);
  });
});

describe("buildCalendar", () => {
  const calendar = buildCalendar(
    [
      makeMatch({ id: "a", date: "2026-12-05T20:30:00Z" }),
      makeMatch({ id: "b", date: null }),
      makeMatch({ id: "c", date: "2026-12-12T18:00:00Z", status: "postponed" }),
    ],
    NOW
  );

  it("tem a estrutura de um calendário e usa quebras de linha CRLF", () => {
    expect(calendar.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(calendar.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(calendar).not.toMatch(/[^\r]\n/);
  });

  it("inclui só os jogos com data", () => {
    expect(calendar.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(calendar).toContain("UID:a@fcporto-calendar");
    expect(calendar).not.toContain("UID:b@fcporto-calendar");
    expect(calendar).toContain("STATUS:TENTATIVE");
  });
});
