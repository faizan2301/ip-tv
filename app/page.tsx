import { Suspense } from "react";

import { ChannelDirectory } from "@/components/channel-directory";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <p className="p-6 text-slate-600 dark:text-slate-300">Loading channel directory...</p>
      }
    >
      <ChannelDirectory />
    </Suspense>
  );
}
