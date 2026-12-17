import { describe, expect, it } from "vitest";
import {
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  isDarkTheme,
  nextTheme,
  parseTheme,
} from "@/lib/theme";

describe("tema", () => {
  it("lê o valor guardado e usa 'system' para tudo o resto", () => {
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme("system")).toBe("system");
    expect(parseTheme(null)).toBe("system");
    expect(parseTheme("qualquer-coisa")).toBe("system");
  });

  it("o botão percorre Sistema → Claro → Escuro → Sistema", () => {
    expect(nextTheme("system")).toBe("light");
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("system");
  });

  it("decide se o tema é escuro", () => {
    expect(isDarkTheme("dark", false)).toBe(true);
    expect(isDarkTheme("light", true)).toBe(false);
    expect(isDarkTheme("system", true)).toBe(true);
    expect(isDarkTheme("system", false)).toBe(false);
  });

  it("o script inicial usa a mesma chave de armazenamento", () => {
    expect(THEME_INIT_SCRIPT).toContain(`"${THEME_STORAGE_KEY}"`);
    expect(THEME_INIT_SCRIPT).toContain("prefers-color-scheme: dark");
  });
});
