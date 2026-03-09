export const DEFAULT_PLAYLIST_URL =
  process.env.IPTV_PLAYLIST_URL ?? "https://iptv-org.github.io/iptv/index.m3u";

export const CHANNELS_CACHE_TTL_SECONDS = Number(process.env.IPTV_CACHE_TTL_SECONDS ?? 3600);
export const CHANNELS_PAGE_SIZE = 60;
