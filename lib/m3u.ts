import { createHash } from "node:crypto";
import { Parser } from "m3u8-parser";

import type { Channel } from "@/types/channel";

interface ParsedExtinf {
  attrs: Record<string, string>;
  title: string;
}

const EXTINF_PREFIX = "#EXTINF:";

function parseExtinf(line: string): ParsedExtinf {
  const cleanLine = line.replace(EXTINF_PREFIX, "");
  const [meta = "", title = "Unknown Channel"] = cleanLine.split(/,(.+)/);
  const attrs: Record<string, string> = {};
  const attrRegex = /([\w-]+)="([^"]*)"/g;

  let match = attrRegex.exec(meta);
  while (match) {
    const [, key, value] = match;
    attrs[key.toLowerCase()] = value.trim();
    match = attrRegex.exec(meta);
  }

  return { attrs, title: title.trim() || "Unknown Channel" };
}

function toChannel(extinfLine: string, streamUrl: string): Channel {
  const { attrs, title } = parseExtinf(extinfLine);
  const name = attrs["tvg-name"]?.trim() || title;
  const tvgId = attrs["tvg-id"]?.trim() || "";
  const group = attrs["group-title"]?.trim() || "Other";
  const country = attrs["tvg-country"]?.trim() || "Unknown";
  const language = attrs["tvg-language"]?.trim() || "Unknown";
  const logo = attrs["tvg-logo"]?.trim() || "";

  const id = createHash("sha1")
    .update([tvgId, name, group, streamUrl].join("|"))
    .digest("hex");

  return {
    id,
    name,
    logo,
    group,
    country,
    language,
    streamUrl: streamUrl.trim(),
    tvgId,
  };
}

export function parseM3UPlaylist(content: string): Channel[] {
  const parser = new Parser();
  parser.push(content);
  parser.end();

  const lines = content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const extinfByStreamUrl = new Map<string, string>();

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (!line.startsWith(EXTINF_PREFIX)) {
      continue;
    }

    let streamLine = "";
    for (let j = i + 1; j < lines.length; j += 1) {
      const candidate = lines[j];
      if (!candidate.startsWith("#")) {
        streamLine = candidate;
        i = j;
        break;
      }
    }

    if (!streamLine) {
      continue;
    }

    extinfByStreamUrl.set(streamLine, line);
  }

  const channels: Channel[] = [];
  const manifestSegments = parser.manifest.segments ?? [];

  for (const segment of manifestSegments) {
    const uri = segment.uri?.trim();
    if (!uri) continue;

    const extinfLine = extinfByStreamUrl.get(uri) ?? `${EXTINF_PREFIX}-1,${segment.title || "Unknown Channel"}`;

    try {
      channels.push(toChannel(extinfLine, uri));
    } catch {
      // Skip malformed entries and continue parsing.
    }
  }

  // Some playlists are not fully represented by m3u8-parser segments.
  if (channels.length === 0) {
    for (const [streamUrl, extinfLine] of extinfByStreamUrl.entries()) {
      try {
        channels.push(toChannel(extinfLine, streamUrl));
      } catch {
        // Ignore malformed entries.
      }
    }
  }

  return channels;
}
