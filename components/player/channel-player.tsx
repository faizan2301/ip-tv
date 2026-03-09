"use client";

import Hls from "hls.js";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { useUserPreferencesStore } from "@/store/use-user-preferences-store";
import type { Channel } from "@/types/channel";

interface ChannelPlayerProps {
  channel: Channel;
}

export function ChannelPlayer({ channel }: ChannelPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const addRecentlyWatched = useUserPreferencesStore((state) => state.addRecentlyWatched);

  useEffect(() => {
    addRecentlyWatched(channel.id);
  }, [addRecentlyWatched, channel.id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setErrorMessage(null);

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = channel.streamUrl;
      video.play().catch(() => {
        setErrorMessage("Autoplay was blocked. Press play to start.");
      });
      return;
    }

    if (!Hls.isSupported()) {
      setErrorMessage("Your browser does not support HLS playback.");
      return;
    }

    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: true,
    });

    hls.loadSource(channel.streamUrl);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      video.play().catch(() => {
        setErrorMessage("Autoplay was blocked. Press play to start.");
      });
    });

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) {
        setErrorMessage("This stream appears to be unavailable or blocked.");
        hls.destroy();
      }
    });

    return () => {
      hls.destroy();
    };
  }, [channel.streamUrl]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-black shadow-lg dark:border-slate-700">
        <video ref={videoRef} controls className="aspect-video w-full" />
      </div>

      {errorMessage ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {errorMessage}
        </div>
      ) : null}

      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
            <Image
              src={channel.logo || "/channel-placeholder.svg"}
              alt={`${channel.name} logo`}
              fill
              sizes="56px"
              className="object-contain p-1"
              unoptimized
            />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{channel.name}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {channel.country} · {channel.group} · {channel.language}
            </p>
          </div>
        </div>
        <a
          href={channel.streamUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Open stream URL
        </a>
      </section>
    </div>
  );
}
