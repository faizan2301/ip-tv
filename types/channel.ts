export interface Channel {
  id: string;
  name: string;
  logo: string;
  group: string;
  country: string;
  language: string;
  streamUrl: string;
  tvgId: string;
}

export interface ChannelFilters {
  countries: string[];
  categories: string[];
  languages: string[];
}

export type ChannelSort = "alphabetical" | "country" | "category";

export interface ChannelsApiResponse {
  channels: Channel[];
  total: number;
  filters: ChannelFilters;
  lastUpdated: string;
  cacheTtlSeconds: number;
}
