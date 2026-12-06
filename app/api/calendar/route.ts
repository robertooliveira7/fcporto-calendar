import { COMPETITION_LABELS } from "@/constants/competitions";
import { getAllFixtures } from "@/services/matches";
import type { Match } from "@/types/match";

function escapeIcsText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatIcsDate(date: string) {
  return new Date(date)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

/**
 * A norma do formato (RFC 5545) limita cada linha a 75 bytes.
 * As linhas mais compridas são partidas, e cada continuação
 * começa com um espaço.
 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  const chunks: string[] = [];

  let current = "";
  let currentBytes = 0;
  let limit = 75;

  for (const char of line) {
    const charBytes = encoder.encode(char).length;

    if (currentBytes + charBytes > limit) {
      chunks.push(current);
      current = "";
      currentBytes = 0;
      // O espaço inicial da continuação também conta como 1 byte.
      limit = 74;
    }

    current += char;
    currentBytes += charBytes;
  }

  chunks.push(current);

  return chunks.join("\r\n ");
}

function getMatchTitle(match: Match) {
  const title =
    match.venue !== "away"
      ? `FC Porto vs ${match.opponent}`
      : `${match.opponent} vs FC Porto`;

  if (match.status === "postponed") {
    return `[ADIADO] ${title}`;
  }

  if (match.status === "cancelled") {
    return `[CANCELADO] ${title}`;
  }

  return title;
}

function getIcsStatus(match: Match) {
  switch (match.status) {
    case "cancelled":
      return "CANCELLED";

    case "postponed":
      return "TENTATIVE";

    default:
      return "CONFIRMED";
  }
}

function createEvent(match: Match) {
  if (!match.date) {
    return null;
  }

  const startDate = new Date(match.date);

  const endDate = new Date(
    startDate.getTime() + 2 * 60 * 60 * 1000
  );

  const competition =
    COMPETITION_LABELS[match.competition];

  const venueDescription =
    match.venue === "neutral"
      ? "Jogo em campo neutro"
      : match.venue === "home"
        ? "FC Porto joga em casa"
        : "FC Porto joga fora";

  const description = [
    competition,
    match.round,
    venueDescription,
  ].join(" · ");

  return [
    "BEGIN:VEVENT",
    `UID:${match.id}@fcporto-calendar`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${formatIcsDate(match.date)}`,
    `DTEND:${formatIcsDate(endDate.toISOString())}`,
    `SUMMARY:${escapeIcsText(getMatchTitle(match))}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    match.stadium
      ? `LOCATION:${escapeIcsText(match.stadium)}`
      : null,
    `STATUS:${getIcsStatus(match)}`,
    "END:VEVENT",
  ]
    .filter((line): line is string => Boolean(line))
    .map(foldIcsLine)
    .join("\r\n");
}

export async function GET() {
  const fixtures = await getAllFixtures();

  const events = fixtures
    .filter((match) => match.date !== null)
    .map(createEvent)
    .filter(Boolean);

  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Calendário FC Porto//2026-27//PT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Calendário FC Porto 2026/27",
    "X-WR-CALDESC:Jogos do FC Porto na época 2026/27",
    "X-WR-TIMEZONE:Europe/Lisbon",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
    ...events,
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  return new Response(calendar, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control":
        "public, max-age=0, s-maxage=3600, stale-while-revalidate=300",
    },
  });
}
