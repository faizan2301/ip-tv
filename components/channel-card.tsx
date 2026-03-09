"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

import { useUserPreferencesStore } from "@/store/use-user-preferences-store";
import type { Channel } from "@/types/channel";

interface ChannelCardProps {
  channel: Channel;
}

const FALLBACK_LOGO = "/channel-placeholder.svg";

export function ChannelCard({ channel }: ChannelCardProps) {
  const [logoSrc, setLogoSrc] = useState(channel.logo || FALLBACK_LOGO);
  const favorites = useUserPreferencesStore((state) => state.favorites);
  const toggleFavorite = useUserPreferencesStore((state) => state.toggleFavorite);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isFavorite = favorites.includes(channel.id);
  const returnTo = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-start justify-between">
        <div className="relative h-14 w-14 overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
          <Image
            src={logoSrc}
            alt={`${channel.name} logo`}
            fill
            sizes="56px"
            className="object-contain p-1"
            unoptimized
            onError={() => setLogoSrc(FALLBACK_LOGO)}
          />
        </div>
        <button
          type="button"
          onClick={() => toggleFavorite(channel.id)}
          className="rounded-md px-2 py-1 text-sm text-amber-500 transition hover:bg-amber-50 dark:hover:bg-amber-400/10"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          {isFavorite ? "★" : "☆"}
        </button>
      </div>

      <h3 className="line-clamp-2 min-h-12 text-base font-semibold text-slate-900 dark:text-slate-100">
        {channel.name}
      </h3>
      <div className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300">
        <p>Country: {channel.country}</p>
        <p>Category: {channel.group}</p>
      </div>

      <Link
        href={`/player/${channel.id}?returnTo=${encodeURIComponent(returnTo)}`}
        className="mt-4 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
      >
        Play
      </Link>
    </article>
  );
}
