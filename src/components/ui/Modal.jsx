import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../utils/animations';

export function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  const [rendered, setRendered] = useState(isOpen);
  const backdropRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
    } else if (rendered) {
      if (prefersReducedMotion() || !panelRef.current || !backdropRef.current) {
        setRendered(false);
        return;
      }
      const tl = gsap.timeline({
        onComplete: () => setRendered(false),
      });
      tl.to(panelRef.current, {
        opacity: 0,
        scale: 0.96,
        y: 10,
        duration: 0.16,
        ease: 'power2.in',
      }).to(
        backdropRef.current,
        { opacity: 0, duration: 0.14, ease: 'power1.in' },
        '<'
      );
      return () => tl.kill();
    }
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!rendered || !isOpen || prefersReducedMotion()) return;
    if (!panelRef.current || !backdropRef.current) return;

    const tl = gsap.timeline();
    tl.fromTo(
      backdropRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.2, ease: 'power2.out' }
    ).fromTo(
      panelRef.current,
      { opacity: 0, scale: 0.95, y: 14 },
      { opacity: 1, scale: 1, y: 0, duration: 0.24, ease: 'power3.out' },
      '<0.03'
    );
    return () => tl.kill();
  }, [rendered, isOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!rendered) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        ref={backdropRef}
        onClick={onClose}
        className="fixed inset-0 bg-[#29232A]/55 backdrop-blur-sm"
      />
      <div
        ref={panelRef}
        className={`relative z-10 w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-2xl dark:border-[#3A222D] dark:bg-[#1B0E14]`}
      >
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#EADCE2]/70 pb-3.5 dark:border-[#3A222D]">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-[#29232A] dark:text-[#FFF9F7]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-sm text-[#81747C] dark:text-[#C9B7BF]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#81747C] transition hover:bg-[#F5E9ED] hover:text-[#5B1835] dark:hover:bg-[#2E1520] dark:hover:text-[#DFB9C7]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'primary',
  loading = false,
}) {
  const btnClass =
    variant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : 'bg-[#5B1835] hover:bg-[#7B294B] text-white';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm leading-relaxed text-[#29232A]/85 dark:text-[#E7D8DF]">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="btn-secondary px-4 py-2 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={`rounded-xl px-4 py-2 text-sm font-semibold shadow-soft transition active:scale-[0.98] disabled:opacity-60 ${btnClass}`}
        >
          {loading ? 'Processing...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
