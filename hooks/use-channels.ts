"use client";

import useSWR from "swr";

import type { ChannelsApiResponse } from "@/types/channel";

const fetcher = async (url: string): Promise<ChannelsApiResponse> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to load IPTV channels");
  }
  return response.json();
};

export function useChannels() {
  return useSWR<ChannelsApiResponse>("/api/channels", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 30_000,
  });
}
