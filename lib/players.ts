import type { Player } from "@/types/player";

/** Compara nomes sem maiúsculas, acentos, hífenes nem espaços a mais. */
export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[-.']/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function findPlayer(
  roster: Player[],
  name: string
): Player | undefined {
  const key = normalizeName(name);

  return roster.find(
    (player) =>
      normalizeName(player.name) === key ||
      (player.aliases ?? []).some((alias) => normalizeName(alias) === key)
  );
}
