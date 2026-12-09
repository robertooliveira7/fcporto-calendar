import type { Match, MatchStatus } from "@/types/match";

const LIGA_PORTUGAL_BASE_URL = "https://www.ligaportugal.pt";
const TACA_LIGA_MATCH_PATH =
  "/match/20262027/allianzcup/1/1";

export type TacaLigaMatchData = {
  homeTeam: string;
  awayTeam: string;
  dateLabel: string;
  time: string;
  homeCrest: string | null;
  awayCrest: string | null;
  homeScore: number | null;
  awayScore: number | null;
  status: MatchStatus;
};

async function getLigaPortugalMatchPage(
  path: string
): Promise<string> {
  const response = await fetch(
    `${LIGA_PORTUGAL_BASE_URL}${path}`,
    {
      // A página tem mais de 2 MB, por isso não cabe na cache de dados do
      // Next.js. O resultado já lido fica em cache em getTacaLigaFixtures
      // (services/matches.ts). Aqui só limitamos o tempo de espera.
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Erro ao obter jogo da Liga Portugal: ${response.status}`
    );
  }

  return response.text();
}

export async function getTacaLigaMatchPage(): Promise<string> {
  return getLigaPortugalMatchPage(
    TACA_LIGA_MATCH_PATH
  );
}

export function parseTacaLigaMatchPage(
  html: string
): TacaLigaMatchData {
  const homeSection = html.match(
    /match_header_info_club match_header_info_home([\s\S]*?)match_header_info_result/
  );

  const awaySection = html.match(
    /match_header_info_club match_header_info_away([\s\S]*?)(?:match_header|<\/main>|<\/section>)/
  );

  const homeTeam = homeSection?.[1].match(
    /class="club_name_label"[^>]*>([^<]+)<\/a>/
  )?.[1];

  const awayTeam = awaySection?.[1].match(
    /class="club_name_label"[^>]*>([^<]+)<\/a>/
  )?.[1];

  const homeCrest = homeSection?.[1].match(
    /<img[^>]+src="([^"]+)"[^>]+alt="[^"]+"/
  )?.[1];

  const awayCrest = awaySection?.[1].match(
    /<img[^>]+src="([^"]+)"[^>]+alt="[^"]+"/
  )?.[1];

  const dateLabel = html.match(
    /class="container-date"[\s\S]*?<span>([^<]+)<\/span>/
  )?.[1];

  const scoreSection = html.match(
    /class="match-item-row-score[^"]*"[\s\S]*?<\/div>/
  )?.[0];

  const scheduledTime = html.match(
    /class="match-item-row-score no_info"[\s\S]*?<div>([^<]+)<\/div>/
  )?.[1];

  let homeScore: number | null = null;
  let awayScore: number | null = null;
  let status: MatchStatus = "scheduled";

  if (scoreSection) {
    const scoreMatch = scoreSection.match(
      /(\d+)\s*[-–]\s*(\d+)/
    );

    if (scoreMatch) {
      homeScore = Number(scoreMatch[1]);
      awayScore = Number(scoreMatch[2]);
      status = "finished";
    }
  }

  if (!homeTeam || !awayTeam || !dateLabel) {
    throw new Error(
      "Não foi possível extrair os dados do jogo da Taça da Liga."
    );
  }

  const timeFromDate = dateLabel.match(
    /(\d{1,2}h\d{2})/
  )?.[1];

  return {
    homeTeam: homeTeam.trim(),
    awayTeam: awayTeam.trim(),
    dateLabel: dateLabel.trim(),
    time:
      scheduledTime?.trim() ??
      timeFromDate ??
      "",
    homeCrest: homeCrest ?? null,
    awayCrest: awayCrest ?? null,
    homeScore,
    awayScore,
    status,
  };
}

const LISBON_TIME_ZONE = "Europe/Lisbon";

/**
 * Diferença, em minutos, entre a hora de Lisboa e UTC num dado instante:
 * 0 no inverno e 60 no verão.
 */
function getLisbonOffsetInMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: LISBON_TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  const lisbonAsUtc = Date.UTC(
    value("year"),
    value("month") - 1,
    value("day"),
    value("hour"),
    value("minute"),
    value("second")
  );

  return Math.round((lisbonAsUtc - date.getTime()) / 60000);
}

/**
 * Converte uma data e hora locais de Lisboa para um instante UTC (ISO),
 * tendo em conta a hora de verão.
 */
export function lisbonLocalTimeToUtcIso(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number
): string {
  const localAsUtc = Date.UTC(year, month - 1, day, hour, minute);

  const offset = getLisbonOffsetInMinutes(new Date(localAsUtc));
  let utc = localAsUtc - offset * 60000;

  // Junto à mudança de hora o desvio pode ser diferente no instante final.
  const adjustedOffset = getLisbonOffsetInMinutes(new Date(utc));

  if (adjustedOffset !== offset) {
    utc = localAsUtc - adjustedOffset * 60000;
  }

  return new Date(utc).toISOString().replace(".000Z", "Z");
}

export function buildTacaLigaDate(
  dateLabel: string,
  time: string
): string | null {
  const monthMap: Record<string, number> = {
    jan: 1,
    fev: 2,
    mar: 3,
    abr: 4,
    mai: 5,
    jun: 6,
    jul: 7,
    ago: 8,
    set: 9,
    out: 10,
    nov: 11,
    dez: 12,
  };

  const dateMatch = dateLabel.match(
    /(\d{1,2})\s+([a-zç]+)(?:\s+(\d{4}))?/i
  );

  const timeMatch = time.match(
    /(\d{1,2})h(\d{2})/
  );

  if (!dateMatch || !timeMatch) {
    return null;
  }

  const month = monthMap[dateMatch[2].toLowerCase()];

  if (!month) {
    return null;
  }

  // Se o texto não trouxer o ano, usamos o da época 2026/27:
  // de julho a dezembro é 2026 e de janeiro a junho é 2027.
  const year = dateMatch[3]
    ? Number(dateMatch[3])
    : month >= 7
      ? 2026
      : 2027;

  return lisbonLocalTimeToUtcIso(
    year,
    month,
    Number(dateMatch[1]),
    Number(timeMatch[1]),
    Number(timeMatch[2])
  );
}

export async function getTacaLigaMatch(): Promise<Match> {
  const html = await getTacaLigaMatchPage();
  const data = parseTacaLigaMatchPage(html);

  const fcPortoIsHome =
    data.homeTeam === "FC Porto";

  const opponent = fcPortoIsHome
    ? data.awayTeam
    : data.homeTeam;

  const hasScore =
    data.homeScore !== null &&
    data.awayScore !== null;

  return {
    id: "taca-liga-2026-27-quartos",
    opponent,
    competition: "taca-liga",
    round: "Quartos de final",

    date: buildTacaLigaDate(
      data.dateLabel,
      data.time
    ),

    stadium: fcPortoIsHome
      ? "Estádio do Dragão"
      : "",

    venue: fcPortoIsHome
      ? "home"
      : "away",

    status: data.status,

    score: hasScore
      ? {
          fcPorto: fcPortoIsHome
            ? data.homeScore!
            : data.awayScore!,

          opponent: fcPortoIsHome
            ? data.awayScore!
            : data.homeScore!,
        }
      : null,

    goals: [],

    fcPortoCrest: fcPortoIsHome
      ? data.homeCrest ?? undefined
      : data.awayCrest ?? undefined,

    opponentCrest: fcPortoIsHome
      ? data.awayCrest ?? undefined
      : data.homeCrest ?? undefined,
  };
}