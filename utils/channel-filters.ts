import type { Channel, ChannelFilters, ChannelSort } from "@/types/channel";

interface FilterArgs {
  search?: string;
  country?: string;
  category?: string;
  language?: string;
  sort?: ChannelSort;
}

function normalize(value: string): string {
  return value.toLowerCase().trim();
}

export function getFilterOptions(channels: Channel[]): ChannelFilters {
  const countries = new Set<string>();
  const categories = new Set<string>();
  const languages = new Set<string>();

  for (const channel of channels) {
    if (channel.country) countries.add(channel.country);
    if (channel.group) categories.add(channel.group);
    if (channel.language) languages.add(channel.language);
  }

  return {
    countries: [...countries].sort((a, b) => a.localeCompare(b)),
    categories: [...categories].sort((a, b) => a.localeCompare(b)),
    languages: [...languages].sort((a, b) => a.localeCompare(b)),
  };
}

export function filterAndSortChannels(channels: Channel[], args: FilterArgs): Channel[] {
  const { search = "", country = "", category = "", language = "", sort = "alphabetical" } = args;
  const normalizedSearch = normalize(search);

  const filtered = channels.filter((channel) => {
    if (normalizedSearch && !normalize(channel.name).includes(normalizedSearch)) {
      return false;
    }
    if (country && channel.country !== country) {
      return false;
    }
    if (category && channel.group !== category) {
      return false;
    }
    if (language && channel.language !== language) {
      return false;
    }

    return true;
  });

  return filtered.sort((a, b) => {
    if (sort === "country") {
      return a.country.localeCompare(b.country) || a.name.localeCompare(b.name);
    }
    if (sort === "category") {
      return a.group.localeCompare(b.group) || a.name.localeCompare(b.name);
    }
    return a.name.localeCompare(b.name);
  });
}
