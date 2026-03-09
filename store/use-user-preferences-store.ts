"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface UserPreferencesState {
  favorites: string[];
  recentlyWatched: string[];
  darkMode: boolean;
  toggleFavorite: (channelId: string) => void;
  addRecentlyWatched: (channelId: string) => void;
  setDarkMode: (enabled: boolean) => void;
}

const RECENTLY_WATCHED_LIMIT = 12;

export const useUserPreferencesStore = create<UserPreferencesState>()(
  persist(
    (set) => ({
      favorites: [],
      recentlyWatched: [],
      darkMode: true,
      toggleFavorite: (channelId) =>
        set((state) => {
          const hasFavorite = state.favorites.includes(channelId);
          return {
            favorites: hasFavorite
              ? state.favorites.filter((id) => id !== channelId)
              : [channelId, ...state.favorites],
          };
        }),
      addRecentlyWatched: (channelId) =>
        set((state) => ({
          recentlyWatched: [channelId, ...state.recentlyWatched.filter((id) => id !== channelId)].slice(
            0,
            RECENTLY_WATCHED_LIMIT,
          ),
        })),
      setDarkMode: (enabled) => set({ darkMode: enabled }),
    }),
    {
      name: "iptv-user-preferences",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        favorites: state.favorites,
        recentlyWatched: state.recentlyWatched,
        darkMode: state.darkMode,
      }),
    },
  ),
);
