import { CHANNELS_CACHE_TTL_SECONDS, DEFAULT_PLAYLIST_URL } from "@/lib/constants";
import { parseM3UPlaylist } from "@/lib/m3u";
import { getFilterOptions } from "@/utils/channel-filters";
import type { Channel, ChannelFilters } from "@/types/channel";

interface ChannelsCache {
  channels: Channel[];
  fetchedAt: number;
}

interface MetadataCache {
  data: IptvOrgMetadata;
  fetchedAt: number;
}

interface IptvOrgChannel {
  id: string;
  country: string | null;
}

interface IptvOrgCountry {
  code: string;
  name: string;
  languages: string[];
}

interface IptvOrgLanguage {
  code: string;
  name: string;
}

interface IptvOrgMetadata {
  channelsById: Map<string, IptvOrgChannel>;
  countryNameByCode: Map<string, string>;
  languageNamesByCountryCode: Map<string, string[]>;
}

const METADATA_CACHE_TTL_SECONDS = 24 * 60 * 60;
const IPTV_ORG_API_BASE = "https://iptv-org.github.io/api";

declare global {
  // eslint-disable-next-line no-var
  var channelsCache: ChannelsCache | undefined;
  // eslint-disable-next-line no-var
  var channelsMetadataCache: MetadataCache | undefined;
}

export interface ChannelsPayload {
  channels: Channel[];
  filters: ChannelFilters;
  fetchedAt: number;
}

function getCache() {
  return global.channelsCache;
}

function setCache(cache: ChannelsCache) {
  global.channelsCache = cache;
}

function getMetadataCache() {
  return global.channelsMetadataCache;
}

function setMetadataCache(cache: MetadataCache) {
  global.channelsMetadataCache = cache;
}

function isCacheValid(cache?: ChannelsCache) {
  if (!cache) {
    return false;
  }

  const age = Date.now() - cache.fetchedAt;
  return age < CHANNELS_CACHE_TTL_SECONDS * 1000;
}

function isMetadataCacheValid(cache?: MetadataCache) {
  if (!cache) {
    return false;
  }

  const age = Date.now() - cache.fetchedAt;
  return age < METADATA_CACHE_TTL_SECONDS * 1000;
}

async function fetchPlaylist() {
  const response = await fetch(DEFAULT_PLAYLIST_URL, {
    // Playlist and metadata are cached in-process via TTL caches below.
    // Avoid Next.js fetch-cache writes for large payloads (>2MB).
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Unable to fetch M3U playlist (${response.status})`);
  }

  return response.text();
}

function normalizeCountryCode(countryCode?: string | null): string {
  return (countryCode ?? "").trim().toUpperCase();
}

function getPotentialChannelIds(channel: Channel): string[] {
  const tvgId = channel.tvgId?.trim();
  const ids = new Set<string>();

  if (tvgId) {
    ids.add(tvgId);
    const baseId = tvgId.split("@")[0];
    if (baseId) ids.add(baseId);
  }

  return [...ids];
}

function inferCountryCodeFromTvgId(tvgId?: string): string {
  const baseId = (tvgId ?? "").split("@")[0];
  const suffix = baseId.split(".").pop() ?? "";
  const candidate = suffix.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(candidate) ? candidate : "";
}

function joinLanguageNames(languageNames: string[]) {
  if (languageNames.length === 0) return "Unknown";
  return languageNames.join(", ");
}

function enrichChannels(channels: Channel[], metadata: IptvOrgMetadata): Channel[] {
  return channels.map((channel) => {
    const possibleIds = getPotentialChannelIds(channel);
    const matched = possibleIds
      .map((id) => metadata.channelsById.get(id))
      .find((entry): entry is IptvOrgChannel => Boolean(entry));

    const fallbackCountryCode = inferCountryCodeFromTvgId(channel.tvgId);
    const finalCountryCode = normalizeCountryCode(matched?.country) || fallbackCountryCode;

    const country = finalCountryCode
      ? metadata.countryNameByCode.get(finalCountryCode) || finalCountryCode
      : channel.country;

    const languages = finalCountryCode
      ? metadata.languageNamesByCountryCode.get(finalCountryCode) ?? []
      : [];

    return {
      ...channel,
      country: country || "Unknown",
      language:
        channel.language && channel.language !== "Unknown"
          ? channel.language
          : joinLanguageNames(languages),
    };
  });
}

async function fetchIptvOrgMetadata(): Promise<IptvOrgMetadata> {
  const cached = getMetadataCache();
  if (isMetadataCacheValid(cached)) {
    return cached!.data;
  }

  const [channelsResponse, countriesResponse, languagesResponse] = await Promise.all([
    fetch(`${IPTV_ORG_API_BASE}/channels.json`, { cache: "no-store" }),
    fetch(`${IPTV_ORG_API_BASE}/countries.json`, { cache: "no-store" }),
    fetch(`${IPTV_ORG_API_BASE}/languages.json`, { cache: "no-store" }),
  ]);

  if (!channelsResponse.ok || !countriesResponse.ok || !languagesResponse.ok) {
    throw new Error("Unable to fetch IPTV-org metadata");
  }

  const [channelsData, countriesData, languagesData] = (await Promise.all([
    channelsResponse.json(),
    countriesResponse.json(),
    languagesResponse.json(),
  ])) as [IptvOrgChannel[], IptvOrgCountry[], IptvOrgLanguage[]];

  const languageNameByCode = new Map(
    languagesData.map((language) => [language.code.trim().toLowerCase(), language.name]),
  );

  const countryNameByCode = new Map(
    countriesData.map((country) => [country.code.trim().toUpperCase(), country.name]),
  );

  const languageNamesByCountryCode = new Map<string, string[]>();
  for (const country of countriesData) {
    const code = country.code.trim().toUpperCase();
    const names = (country.languages ?? [])
      .map((langCode) => languageNameByCode.get(langCode.trim().toLowerCase()))
      .filter((name): name is string => Boolean(name));
    languageNamesByCountryCode.set(code, names);
  }

  const data: IptvOrgMetadata = {
    channelsById: new Map(channelsData.map((channel) => [channel.id, channel])),
    countryNameByCode,
    languageNamesByCountryCode,
  };

  setMetadataCache({ data, fetchedAt: Date.now() });

  return data;
}

export async function getChannels(forceRefresh = false): Promise<ChannelsPayload> {
  const cached = getCache();
  if (!forceRefresh && isCacheValid(cached)) {
    return {
      channels: cached!.channels,
      filters: getFilterOptions(cached!.channels),
      fetchedAt: cached!.fetchedAt,
    };
  }

  const playlist = await fetchPlaylist();
  const parsedChannels = parseM3UPlaylist(playlist);
  let finalChannels = parsedChannels;

  try {
    const metadata = await fetchIptvOrgMetadata();
    finalChannels = enrichChannels(parsedChannels, metadata);
  } catch {
    // Keep basic parsed channels when metadata API is unavailable.
  }

  const enrichedChannels = finalChannels.sort((a, b) => a.name.localeCompare(b.name));
  const fetchedAt = Date.now();

  setCache({ channels: enrichedChannels, fetchedAt });

  return {
    channels: enrichedChannels,
    filters: getFilterOptions(enrichedChannels),
    fetchedAt,
  };
}
