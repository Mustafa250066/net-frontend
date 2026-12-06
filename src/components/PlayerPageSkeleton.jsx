import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const PlayerPageSkeleton = () => (
  <main
    role="status"
    aria-label="Loading video"
    aria-busy="true"
    className="min-h-screen bg-[#0f0f0f] text-white"
  >
    <div className="w-full border-b border-gray-800 p-3 sm:p-4">
      <Skeleton className="ml-2 h-10 w-24 bg-gray-800 sm:ml-6" />
    </div>
    <section className="flex w-full justify-center border-b border-gray-800 bg-black">
      <div className="aspect-video w-full max-w-6xl bg-[#080808] p-4 sm:p-8">
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-gray-700 border-t-[#e50914]" />
          <p className="text-sm text-gray-400">Preparing your video…</p>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="space-y-3">
        <Skeleton className="h-7 w-2/3 max-w-md bg-gray-800" />
        <Skeleton className="h-4 w-40 bg-gray-900" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full max-w-3xl bg-gray-900" />
        <Skeleton className="h-4 w-4/5 max-w-2xl bg-gray-900" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 w-28 bg-gray-800" />
        <Skeleton className="h-10 w-28 bg-gray-800" />
      </div>
    </section>
  </main>
);

export default PlayerPageSkeleton;
