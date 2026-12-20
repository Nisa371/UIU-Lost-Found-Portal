import { cn } from '@/utils/cn';

export type LoadingSkeletonVariant =
  | 'card'
  | 'card-grid'
  | 'table'
  | 'detail'
  | 'line';

export interface LoadingSkeletonProps {
  variant?: LoadingSkeletonVariant;
  count?: number;
  className?: string;
}

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse rounded-lg bg-slate-200/80', className)}
      aria-hidden="true"
    />
  );
}

function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <SkeletonBlock className="h-40 w-full rounded-none" />
      <div className="p-4 space-y-3">
        <SkeletonBlock className="h-4 w-20" />
        <SkeletonBlock className="h-5 w-3/4" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-2/3" />
      </div>
    </div>
  );
}

export function LoadingSkeleton({
  variant = 'card-grid',
  count = 6,
  className,
}: LoadingSkeletonProps) {
  return (
    <div aria-busy="true" aria-label="Loading content" className={className}>
      {variant === 'card' && <CardSkeleton />}

      {variant === 'card-grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: count }, (_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      )}

      {variant === 'table' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <SkeletonBlock className="h-8 w-full" />
          {Array.from({ length: count }, (_, idx) => (
            <SkeletonBlock key={idx} className="h-12 w-full" />
          ))}
        </div>
      )}

      {variant === 'detail' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <SkeletonBlock className="lg:col-span-3 h-80 w-full rounded-2xl" />
          <div className="lg:col-span-2 space-y-4">
            <SkeletonBlock className="h-6 w-28" />
            <SkeletonBlock className="h-8 w-3/4" />
            <SkeletonBlock className="h-24 w-full" />
            <SkeletonBlock className="h-10 w-full" />
          </div>
        </div>
      )}

      {variant === 'line' && (
        <div className="space-y-2">
          {Array.from({ length: count }, (_, idx) => (
            <SkeletonBlock key={idx} className="h-4 w-full" />
          ))}
        </div>
      )}
    </div>
  );
}
