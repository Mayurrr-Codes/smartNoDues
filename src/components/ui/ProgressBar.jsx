import { motion } from 'framer-motion';

export default function ProgressBar({ value = 0, label, showPercent = true, size = 'md' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const barColor =
    clamped === 100
      ? 'bg-emerald-500'
      : clamped >= 50
      ? 'bg-indigo-600'
      : 'bg-blue-500';
  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
          <span className="text-slate-600 dark:text-slate-400">{label}</span>
          {showPercent && (
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${heightClass}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className={`${heightClass} rounded-full ${barColor}`}
        />
      </div>
    </div>
  );
}
