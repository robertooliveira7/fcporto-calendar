export type PlayerPosition = "GR" | "DEF" | "MED" | "AVA";

export type Player = {
  id: string;
  /** Nome usado no site (e nos marcadores em fixtures.ts). */
  name: string;
  /** Número da camisola (opcional, ex.: jogadores que já saíram). */
  number?: number;
  position: PlayerPosition;
  /** Outras formas de escrever o nome, aceites nos marcadores. */
  aliases?: string[];
  /** false = já não está no plantel, mas mantém as estatísticas. */
  active?: boolean;
};
