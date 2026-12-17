import Image from "next/image";

import { COMPETITION_LOGOS } from "@/constants/competitions";
import type { Competition } from "@/types/match";

type CompetitionLogoProps = {
  competition: Competition;
  /** Tamanho em píxeis (o logo é quadrado). */
  size?: number;
};

// Logos que já são um quadrado com fundo próprio (o da Taça da Liga é azul):
// ficam sem margem nem contorno.
const HAS_OWN_BACKGROUND: ReadonlySet<Competition> = new Set(["taca-liga"]);

// No modo escuro, todos os logos aparecem num quadrado do mesmo tamanho: fundo
// branco, contorno fino e o logo centrado com uma pequena margem.
// No modo claro, os logos ficam como são (sem quadrado).
const TILE =
  "dark:box-border dark:border dark:border-slate-200 dark:bg-[#ffffff] dark:p-[3px]";

// O logo é decorativo: o nome da competição aparece sempre ao lado.
export function CompetitionLogo({
  competition,
  size = 40,
}: CompetitionLogoProps) {
  const tile = HAS_OWN_BACKGROUND.has(competition) ? "" : TILE;

  return (
    <span
      className={`inline-flex shrink-0 overflow-hidden rounded-lg ${tile}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={COMPETITION_LOGOS[competition]}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="h-full w-full object-contain"
      />
    </span>
  );
}
