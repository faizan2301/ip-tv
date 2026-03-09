"use client";

import { useEffect } from "react";
import { SWRConfig } from "swr";

import { useUserPreferencesStore } from "@/store/use-user-preferences-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const darkMode = useUserPreferencesStore((state) => state.darkMode);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <SWRConfig value={{ revalidateOnFocus: false, shouldRetryOnError: false }}>{children}</SWRConfig>
  );
}
