import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COMPETITION_LABELS, COMPETITION_LOGOS } from "@/constants/competitions";

describe("logos das competições", () => {
  it("todas as competições têm logo", () => {
    expect(Object.keys(COMPETITION_LOGOS).sort()).toEqual(
      Object.keys(COMPETITION_LABELS).sort()
    );
  });

  it("os ficheiros dos logos existem em public/", () => {
    for (const [competition, src] of Object.entries(COMPETITION_LOGOS)) {
      const file = path.join(process.cwd(), "public", src);

      expect(existsSync(file), `${competition}: falta ${src}`).toBe(true);
    }
  });
});
