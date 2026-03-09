import { ThemeToggle } from "@/components/theme-toggle";

interface HeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
}

export function Header({ search, onSearchChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">IPTV Explorer</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Discover and play public IPTV channels
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search channels..."
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 outline-none ring-indigo-500 transition placeholder:text-slate-400 focus:ring-2 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:min-w-80"
            aria-label="Search channels by name"
          />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
