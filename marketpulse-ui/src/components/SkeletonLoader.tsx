import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse rounded-xl bg-white/[0.04] border border-white/[0.03] ${className}`}
    />
  );
};

export const PriceCardSkeleton: React.FC = () => {
  return (
    <div className="rounded-2xl bg-[#0c1220]/80 border border-white/5 p-5 space-y-4">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-3 w-28" />
      </div>
      <div className="pt-3 border-t border-white/5 flex justify-between items-center">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-8 w-28" />
      </div>
    </div>
  );
};

export const ChartSkeleton: React.FC = () => {
  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
        <Skeleton className="h-8 w-44 rounded-xl" />
      </div>
      <Skeleton className="h-[320px] w-full rounded-xl" />
    </div>
  );
};
