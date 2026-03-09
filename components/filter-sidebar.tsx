import type { ChannelFilters, ChannelSort } from "@/types/channel";

interface FilterSidebarProps {
  filters: ChannelFilters;
  selectedCountry: string;
  selectedCategory: string;
  selectedLanguage: string;
  sort: ChannelSort;
  favoritesOnly: boolean;
  onCountryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onLanguageChange: (value: string) => void;
  onSortChange: (value: ChannelSort) => void;
  onFavoritesOnlyChange: (checked: boolean) => void;
  onReset: () => void;
}

export function FilterSidebar({
  filters,
  selectedCountry,
  selectedCategory,
  selectedLanguage,
  sort,
  favoritesOnly,
  onCountryChange,
  onCategoryChange,
  onLanguageChange,
  onSortChange,
  onFavoritesOnlyChange,
  onReset,
}: FilterSidebarProps) {
  return (
    <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Filters
      </h2>
      <div className="space-y-4">
        <label className="block text-sm">
          <span className="mb-1 block text-slate-700 dark:text-slate-200">Country</span>
          <select
            value={selectedCountry}
            onChange={(event) => onCountryChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">All countries</option>
            {filters.countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-slate-700 dark:text-slate-200">Category</span>
          <select
            value={selectedCategory}
            onChange={(event) => onCategoryChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">All categories</option>
            {filters.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-slate-700 dark:text-slate-200">Language</span>
          <select
            value={selectedLanguage}
            onChange={(event) => onLanguageChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">All languages</option>
            {filters.languages.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-slate-700 dark:text-slate-200">Sort by</span>
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value as ChannelSort)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="alphabetical">Alphabetical</option>
            <option value="country">Country</option>
            <option value="category">Category</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(event) => onFavoritesOnlyChange(event.target.checked)}
          />
          Favorites only
        </label>

        <button
          type="button"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          onClick={onReset}
        >
          Reset filters
        </button>
      </div>
    </aside>
  );
}
