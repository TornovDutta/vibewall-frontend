interface Props {
  count?: number;
}

export default function SkeletonCard({ count = 3 }: Props) {
  return (
    <div className="space-y-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="vw-card-clean overflow-hidden p-5 sm:p-6 space-y-4 stagger-enter"
          style={{ '--stagger-delay': `${i * 80}ms` } as React.CSSProperties}
        >
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl shimmer-surface shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-3.5 w-28 rounded-full shimmer-surface" />
              <div className="h-2.5 w-20 rounded-full shimmer-surface" />
            </div>
            <div className="h-6 w-14 rounded-full shimmer-surface" />
          </div>

          {/* Body lines */}
          <div className="space-y-2.5 pt-1">
            <div className="h-3.5 w-full rounded-full shimmer-surface" />
            <div className="h-3.5 w-11/12 rounded-full shimmer-surface" />
            <div className="h-3.5 w-3/4 rounded-full shimmer-surface" />
          </div>

          {/* Pills row */}
          <div className="flex items-center gap-2 pt-2">
            <div className="h-7 w-24 rounded-full shimmer-surface" />
            <div className="h-7 w-20 rounded-full shimmer-surface" />
            <div className="h-7 w-20 rounded-full shimmer-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}
