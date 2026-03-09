import Link from "next/link";
import { notFound } from "next/navigation";

import { ChannelPlayer } from "@/components/player/channel-player";
import { getChannels } from "@/lib/channels-service";

interface PlayerPageProps {
  params: {
    channelId: string;
  };
  searchParams?: {
    returnTo?: string;
  };
}

export default async function PlayerPage({ params, searchParams }: PlayerPageProps) {
  const { channels } = await getChannels();
  const channel = channels.find((item) => item.id === params.channelId);
  const returnTo =
    searchParams?.returnTo && searchParams.returnTo.startsWith("/") ? searchParams.returnTo : "/";

  if (!channel) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-5xl px-4">
        <Link
          href={returnTo}
          className="mb-4 inline-flex rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Back to directory
        </Link>
      </div>
      <ChannelPlayer channel={channel} />
    </div>
  );
}
