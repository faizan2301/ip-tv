import { NextResponse } from "next/server";

import { CHANNELS_CACHE_TTL_SECONDS } from "@/lib/constants";
import { getChannels } from "@/lib/channels-service";
import { filterAndSortChannels } from "@/utils/channel-filters";
import type { ChannelSort } from "@/types/channel";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? "";
    const country = searchParams.get("country") ?? "";
    const category = searchParams.get("category") ?? "";
    const language = searchParams.get("language") ?? "";
    const sort = (searchParams.get("sort") as ChannelSort | null) ?? "alphabetical";
    const refresh = searchParams.get("refresh") === "1";

    const { channels, filters, fetchedAt } = await getChannels(refresh);
    const filtered = filterAndSortChannels(channels, {
      search: q,
      country,
      category,
      language,
      sort,
    });

    return NextResponse.json(
      {
        channels: filtered,
        total: filtered.length,
        filters,
        lastUpdated: new Date(fetchedAt).toISOString(),
        cacheTtlSeconds: CHANNELS_CACHE_TTL_SECONDS,
      },
      {
        headers: {
          "Cache-Control": `public, s-maxage=${CHANNELS_CACHE_TTL_SECONDS}, stale-while-revalidate=60`,
        },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: "Unable to fetch channels", details: message }, { status: 500 });
  }
}
