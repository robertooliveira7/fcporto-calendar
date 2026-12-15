import Image from "next/image";

import { COMPETITION_LOGOS } from "@/constants/competitions";
import type { Competition } from "@/types/match";

type CompetitionLogoProps = {
  competition: Competition;
  /** Tamanho em píxeis (o logo é quadrado). */
  size?: number;
};

// O logo é decorativo: o nome da competição aparece sempre ao lado.
export function CompetitionLogo({
  competition,
  size = 40,
}: CompetitionLogoProps) {
  return (
    <Image
      src={COMPETITION_LOGOS[competition]}
      alt=""
      width={size}
      height={size}
      unoptimized
      className="shrink-0 rounded-lg object-contain"
      style={{ width: size, height: size }}
    />
  );
}
