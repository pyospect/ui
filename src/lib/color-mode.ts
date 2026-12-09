export type ColorMode = "light" | "dark" | "system"
export const THEME_STORAGE_KEY = "pyo-theme"
export const SYSTEM_COLOR_QUERY = "(prefers-color-scheme: dark)"

export function normalizeMode(value: string | null): ColorMode {
  return value === "dark" || value === "system" ? value : "light"
}

export function readStoredMode(): ColorMode {
  try { return normalizeMode(localStorage.getItem(THEME_STORAGE_KEY)) }
  catch { return document.documentElement.classList.contains("dark") ? "dark" : "light" }
}

export function isDarkMode(mode: ColorMode, systemDark: boolean): boolean {
  return mode === "dark" || (mode === "system" && systemDark)
}
