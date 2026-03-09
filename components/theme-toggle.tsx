"use client";

import { useUserPreferencesStore } from "@/store/use-user-preferences-store";

export function ThemeToggle() {
  const darkMode = useUserPreferencesStore((state) => state.darkMode);
  const setDarkMode = useUserPreferencesStore((state) => state.setDarkMode);

  return (
    <button
      type="button"
      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
      onClick={() => setDarkMode(!darkMode)}
      aria-label="Toggle dark mode"
    >
      {darkMode ? "Light" : "Dark"}
    </button>
  );
}
