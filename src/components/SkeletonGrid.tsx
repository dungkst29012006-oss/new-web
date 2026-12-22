"use client";

import React from "react";

export default function SkeletonGrid({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-7">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex flex-col gap-3 animate-pulse">
          {/* 16:9 Thumbnail Skeleton */}
          <div className="w-full aspect-video rounded-xl bg-neutral-200 dark:bg-[#272727]" />

          {/* Info Row Skeleton */}
          <div className="flex items-start gap-3">
            {/* Avatar */}
            <div className="w-9 h-9 rounded-full bg-neutral-200 dark:bg-[#272727] shrink-0" />

            {/* Text lines */}
            <div className="flex-1 space-y-2 pt-0.5">
              <div className="h-4 bg-neutral-200 dark:bg-[#272727] rounded w-11/12" />
              <div className="h-4 bg-neutral-200 dark:bg-[#272727] rounded w-3/4" />
              <div className="h-3 bg-neutral-200 dark:bg-[#272727] rounded w-1/2 mt-1" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
