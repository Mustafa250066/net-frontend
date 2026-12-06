import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const DetailPageSkeleton = ({ type }) => {
  const isShow = type === "show";

  return (
    <main
      role="status"
      aria-label={`Loading ${isShow ? "show" : "movie"} details`}
      aria-busy="true"
      className="min-h-screen overflow-hidden bg-black text-white"
    >
      <section className="relative flex h-[75vh] min-h-[520px] items-end overflow-hidden bg-[#0a0a0a] sm:h-[85vh]">
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 via-gray-900/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        <div className="absolute left-4 top-4 z-10 sm:left-6 sm:top-6">
          <Skeleton className="h-10 w-24 bg-gray-700/70" />
        </div>
        <div className="relative z-10 w-full max-w-7xl space-y-4 px-6 pb-12 sm:px-12 sm:pb-20 md:px-16">
          <Skeleton className="h-4 w-32 bg-gray-700/70" />
          <Skeleton className="h-12 w-4/5 max-w-xl bg-gray-700/70 sm:h-16" />
          <div className="flex gap-3">
            <Skeleton className="h-4 w-20 bg-gray-800" />
            <Skeleton className="h-4 w-16 bg-gray-800" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full max-w-2xl bg-gray-800" />
            <Skeleton className="h-4 w-5/6 max-w-xl bg-gray-800" />
            <Skeleton className="h-4 w-2/3 max-w-lg bg-gray-800" />
          </div>
          <Skeleton className="h-12 w-36 bg-gray-700/70" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-8 w-48 bg-gray-800" />
          {isShow && <Skeleton className="h-10 w-40 bg-gray-800" />}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: isShow ? 3 : 5 }, (_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="aspect-[2/3] w-full rounded-lg bg-gray-800" />
              <Skeleton className="h-4 w-4/5 bg-gray-800" />
              <Skeleton className="h-3 w-full bg-gray-900" />
            </div>
          ))}
        </div>
      </section>
      <span className="sr-only">Loading page content</span>
    </main>
  );
};

export default DetailPageSkeleton;
