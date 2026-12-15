import type { Competition } from "@/types/match";

export const COMPETITION_LABELS: Record<Competition, string> = {
  liga: "Liga",
  "taca-portugal": "Taça de Portugal",
  "taca-liga": "Taça da Liga",
  supertaca: "Supertaça",
  "champions-league": "Liga dos Campeões",
};

// Logos guardados em public/logos/competicoes/.
export const COMPETITION_LOGOS: Record<Competition, string> = {
  liga: "/logos/competicoes/liga.png",
  "taca-portugal": "/logos/competicoes/taca-portugal.png",
  "taca-liga": "/logos/competicoes/taca-liga.png",
  supertaca: "/logos/competicoes/supertaca.png",
  "champions-league": "/logos/competicoes/champions-league.png",
};
