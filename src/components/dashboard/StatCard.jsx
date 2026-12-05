export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'indigo',
}) {
  const accentMap = {
    indigo:
      'bg-[#F5E9ED] text-[#5B1835] ring-1 ring-[#EADCE2] dark:bg-[#2E1520] dark:text-[#DFB9C7] dark:ring-[#4E2336]',
    burgundy:
      'bg-[#5B1835] text-white shadow-soft dark:bg-[#7B294B]',
    emerald:
      'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900/60',
    amber:
      'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-900/60',
    rose:
      'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-900/60',
    blue:
      'bg-[#F5E9ED] text-[#7B294B] ring-1 ring-[#C9829B]/40 dark:bg-[#2A141E] dark:text-[#C9829B] dark:ring-[#5B1835]',
  };

  return (
    <div className="gsap-stat-card group card-surface-hover relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#F5E9ED]/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:bg-[#5B1835]/20" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#81747C] dark:text-[#C9B7BF]">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#29232A] dark:text-white">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 truncate text-xs text-[#81747C] dark:text-[#B9A4AE]">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
              accentMap[accent] || accentMap.indigo
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
