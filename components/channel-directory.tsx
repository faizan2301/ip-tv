"use client";

import { useCallback, useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { ChannelCard } from "@/components/channel-card";
import { FilterSidebar } from "@/components/filter-sidebar";
import { Header } from "@/components/header";
import { Pagination } from "@/components/pagination";
import { useChannels } from "@/hooks/use-channels";
import { CHANNELS_PAGE_SIZE } from "@/lib/constants";
import { useUserPreferencesStore } from "@/store/use-user-preferences-store";
import { filterAndSortChannels } from "@/utils/channel-filters";
import type { ChannelSort } from "@/types/channel";

export function ChannelDirectory() {
  const { data, error, isLoading } = useChannels();
  const favorites = useUserPreferencesStore((state) => state.favorites);
  const recentlyWatched = useUserPreferencesStore((state) => state.recentlyWatched);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("q") ?? "";
  const country = searchParams.get("country") ?? "";
  const category = searchParams.get("category") ?? "";
  const language = searchParams.get("language") ?? "";
  const sortParam = searchParams.get("sort");
  const sort: ChannelSort =
    sortParam === "country" || sortParam === "category" || sortParam === "alphabetical"
      ? sortParam
      : "alphabetical";
  const favoritesOnly = searchParams.get("favorites") === "1";
  const parsedPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;

  const updateQuery = useCallback(
    (updates: Record<string, string | number | boolean>) => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        if (
          value === "" ||
          value === false ||
          (key === "page" && Number(value) <= 1) ||
          (key === "sort" && value === "alphabetical")
        ) {
          next.delete(key);
        } else if (value === true) {
          next.set(key, "1");
        } else {
          next.set(key, String(value));
        }
      }

      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const filteredChannels = useMemo(() => {
    if (!data?.channels) return [];

    const filtered = filterAndSortChannels(data.channels, {
      search,
      country,
      category,
      language,
      sort,
    });

    return favoritesOnly ? filtered.filter((channel) => favorites.includes(channel.id)) : filtered;
  }, [category, country, data?.channels, favorites, favoritesOnly, language, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredChannels.length / CHANNELS_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    if (page > totalPages) {
      updateQuery({ page: totalPages });
    }
  }, [page, totalPages, updateQuery]);

  const paginatedChannels = useMemo(() => {
    const start = (currentPage - 1) * CHANNELS_PAGE_SIZE;
    return filteredChannels.slice(start, start + CHANNELS_PAGE_SIZE);
  }, [currentPage, filteredChannels]);

  const recentChannelNames = useMemo(() => {
    if (!data?.channels?.length || recentlyWatched.length === 0) return [];

    const map = new Map(data.channels.map((channel) => [channel.id, channel.name]));
    return recentlyWatched.map((id) => map.get(id)).filter(Boolean) as string[];
  }, [data?.channels, recentlyWatched]);

  const resetFilters = () => {
    updateQuery({
      q: "",
      country: "",
      category: "",
      language: "",
      sort: "alphabetical",
      favorites: false,
      page: 1,
    });
  };

  if (isLoading) {
    return <p className="p-6 text-slate-600 dark:text-slate-300">Loading channel directory...</p>;
  }

  if (error || !data) {
    return (
      <div className="p-6">
        <p className="mb-3 text-red-600 dark:text-red-400">
          Unable to load channels right now. Please try again.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Header
        search={search}
        onSearchChange={(value) => {
          updateQuery({ q: value, page: 1 });
        }}
      />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[280px_1fr]">
        <FilterSidebar
          filters={data.filters}
          selectedCountry={country}
          selectedCategory={category}
          selectedLanguage={language}
          sort={sort}
          favoritesOnly={favoritesOnly}
          onCountryChange={(value) => {
            updateQuery({ country: value, page: 1 });
          }}
          onCategoryChange={(value) => {
            updateQuery({ category: value, page: 1 });
          }}
          onLanguageChange={(value) => {
            updateQuery({ language: value, page: 1 });
          }}
          onSortChange={(value) => {
            updateQuery({ sort: value, page: 1 });
          }}
          onFavoritesOnlyChange={(checked) => {
            updateQuery({ favorites: checked, page: 1 });
          }}
          onReset={resetFilters}
        />

        <main>
          <div className="mb-4 flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Showing {paginatedChannels.length} of {filteredChannels.length} channels
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: {new Date(data.lastUpdated).toLocaleString()}
            </p>
          </div>

          {recentChannelNames.length > 0 ? (
            <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
              Recently watched: {recentChannelNames.slice(0, 4).join(", ")}
            </div>
          ) : null}

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {paginatedChannels.map((channel) => (
              <ChannelCard key={channel.id} channel={channel} />
            ))}
          </section>

          {filteredChannels.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600 dark:border-slate-700 dark:text-slate-300">
              No channels match your current search and filters.
            </p>
          ) : null}

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={(nextPage) => updateQuery({ page: nextPage })}
          />
        </main>
      </div>
    </div>
  );
}
