import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../utils/animations';

export default function ProgressBar({ value = 0, label, showPercent = true, size = 'md' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const fillRef = useRef(null);

  const barColor =
    clamped === 100
      ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
      : clamped >= 50
      ? 'bg-gradient-to-r from-[#5B1835] via-[#7B294B] to-[#C9829B]'
      : 'bg-gradient-to-r from-[#7B294B] to-[#C9829B]';

  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2.5';

  useEffect(() => {
    if (!fillRef.current) return;
    if (prefersReducedMotion()) {
      fillRef.current.style.width = `${clamped}%`;
      return;
    }
    const tween = gsap.fromTo(
      fillRef.current,
      { width: '0%' },
      { width: `${clamped}%`, duration: 0.65, ease: 'power3.out' }
    );
    return () => tween.kill();
  }, [clamped]);

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
          <span className="text-[#81747C] dark:text-[#C9B7BF]">{label}</span>
          {showPercent && (
            <span className="font-bold text-[#5B1835] dark:text-[#DFB9C7]">
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-[#F5E9ED] dark:bg-[#2B1620] ${heightClass}`}
      >
        <div
          ref={fillRef}
          style={{ width: `${clamped}%` }}
          className={`${heightClass} rounded-full ${barColor}`}
        />
      </div>
    </div>
  );
}
