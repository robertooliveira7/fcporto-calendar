export type Theme = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

export const THEME_LABELS: Record<Theme, string> = {
  system: "Sistema",
  light: "Claro",
  dark: "Escuro",
};

export function parseTheme(value: string | null): Theme {
  return value === "light" || value === "dark" ? value : "system";
}

// Ordem do botão: Sistema → Claro → Escuro → Sistema.
export function nextTheme(theme: Theme): Theme {
  if (theme === "system") return "light";
  if (theme === "light") return "dark";

  return "system";
}

export function isDarkTheme(theme: Theme, systemPrefersDark: boolean): boolean {
  return theme === "dark" || (theme === "system" && systemPrefersDark);
}

// Corre antes de a página ser desenhada, para não "piscar" branco no modo escuro.
// Tem de fazer o mesmo que isDarkTheme (mantém-se em sincronia pelos testes).
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");}catch(e){}})();`;
