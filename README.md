# IPTV Explorer

Production-ready IPTV directory built with Next.js 14 App Router + TypeScript.

## Features

- Fetches channels from public M3U playlists (defaults to IPTV-org).
- Parses and normalizes channel metadata (`name`, `logo`, `country`, `language`, `category`, `streamUrl`, `tvgId`).
- Search + filter + sorting UI with responsive dashboard layout.
- HLS playback page powered by `hls.js`.
- Server-side cached API route at `/api/channels`.
- Pagination for large channel sets.
- Favorites + recently watched in `localStorage` via Zustand persist.
- Dark mode support.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- SWR
- Zustand
- HLS.js
- ESLint + Prettier

## Environment

Copy `.env.example` to `.env.local` and adjust values if needed:

```bash
cp .env.example .env.local
```

Available env vars:

- `IPTV_PLAYLIST_URL` - M3U playlist URL.
- `IPTV_CACHE_TTL_SECONDS` - server cache duration in seconds.

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
```

## Folder Structure

```
app/
  api/channels/route.ts
  player/[channelId]/page.tsx
components/
  player/channel-player.tsx
hooks/
lib/
store/
types/
utils/
```

## Notes

- This app is intended for public and legal IPTV sources only.
- Stream availability depends on third-party providers and may change over time.
