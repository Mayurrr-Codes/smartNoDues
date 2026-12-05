export function SkeletonCard({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card-surface animate-pulse p-5">
          <div className="h-3.5 w-24 rounded-md bg-[#F5E9ED] dark:bg-[#2D1520]" />
          <div className="mt-3 h-7 w-16 rounded-md bg-[#EADCE2] dark:bg-[#3A222D]" />
          <div className="mt-3 h-3 w-32 rounded-md bg-[#F5E9ED]/80 dark:bg-[#24121B]" />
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
            className="flex animate-pulse items-center justify-between gap-4 border-b border-[#EADCE2]/70 pb-3 last:border-0 dark:border-[#3A222D]"
          >
            <div className="h-4 w-1/4 rounded-md bg-[#F5E9ED] dark:bg-[#2D1520]" />
            <div className="h-4 w-1/5 rounded-md bg-[#EADCE2] dark:bg-[#3A222D]" />
            <div className="h-4 w-1/6 rounded-md bg-[#F5E9ED]/80 dark:bg-[#24121B]" />
            <div className="h-6 w-20 rounded-full bg-[#EADCE2] dark:bg-[#3A222D]" />
          </div>
        ))}
      </div>
    </div>
  );
}
