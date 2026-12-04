export function SkeletonCard({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="card-surface animate-pulse p-5"
        >
          <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-7 w-16 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-3 w-32 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="card-surface overflow-hidden p-4">
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex animate-pulse items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800"
          >
            <div className="h-4 w-1/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-1/5 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-1/6 rounded bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
