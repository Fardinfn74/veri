import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const SkeletonLine: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div className={`skeleton-pulse rounded-md bg-white/5 ${className}`} />
);

export const SkeletonCard: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div className={`glass-panel rounded-2xl p-6 space-y-4 ${className}`}>
    <SkeletonLine className="h-4 w-1/3" />
    <SkeletonLine className="h-3 w-full" />
    <SkeletonLine className="h-3 w-5/6" />
    <SkeletonLine className="h-3 w-4/6" />
  </div>
);

export const SkeletonLeaderboardRow: React.FC = () => (
  <div className="grid grid-cols-12 px-6 py-4 items-center border-b border-border-glass">
    <div className="col-span-2">
      <div className="skeleton-pulse h-7 w-7 rounded-full bg-white/5" />
    </div>
    <div className="col-span-4 flex items-center gap-3">
      <div className="space-y-2 w-full">
        <SkeletonLine className="h-3 w-24" />
        <SkeletonLine className="h-2 w-12" />
      </div>
    </div>
    <div className="col-span-3 flex justify-center">
      <SkeletonLine className="h-6 w-16 rounded-full" />
    </div>
    <div className="col-span-3 flex justify-end">
      <SkeletonLine className="h-3 w-10" />
    </div>
  </div>
);

export const SkeletonReportCard: React.FC = () => (
  <div className="glass-panel rounded-2xl p-6 space-y-6">
    <div className="space-y-2">
      <SkeletonLine className="h-3 w-24" />
      <SkeletonLine className="h-6 w-3/4" />
      <SkeletonLine className="h-3 w-40" />
    </div>
    <div className="rounded-2xl border border-white/5 p-6 space-y-4">
      <div className="flex items-center gap-4">
        <div className="skeleton-pulse h-14 w-14 rounded-xl bg-white/5 shrink-0" />
        <div className="flex-1 space-y-2">
          <SkeletonLine className="h-4 w-32" />
          <SkeletonLine className="h-3 w-full" />
        </div>
        <div className="space-y-2 shrink-0">
          <SkeletonLine className="h-8 w-12 rounded" />
          <SkeletonLine className="h-1.5 w-24 rounded-full" />
        </div>
      </div>
    </div>
    <div className="space-y-3">
      <SkeletonLine className="h-3 w-full" />
      <SkeletonLine className="h-3 w-full" />
      <SkeletonLine className="h-3 w-5/6" />
    </div>
  </div>
);
