import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 4200 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const toast = {
    success: (message, title = 'Success') => addToast({ title, message, type: 'success' }),
    error: (message, title = 'Error') => addToast({ title, message, type: 'error', duration: 5500 }),
    info: (message, title = 'Notice') => addToast({ title, message, type: 'info' }),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon =
              t.type === 'success'
                ? CheckCircle2
                : t.type === 'error'
                ? AlertCircle
                : Info;
            const iconColor =
              t.type === 'success'
                ? 'text-emerald-600 dark:text-emerald-400'
                : t.type === 'error'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#5B1835] dark:text-[#C9829B]';

            const accentBar =
              t.type === 'success'
                ? 'bg-emerald-500'
                : t.type === 'error'
                ? 'bg-rose-500'
                : 'bg-[#5B1835]';

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl border border-[#EADCE2] bg-white p-3.5 pl-4 shadow-elevated dark:border-[#3A222D] dark:bg-[#1B0E14]"
              >
                <span className={`absolute bottom-0 left-0 top-0 w-1 ${accentBar}`} />
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#29232A] dark:text-[#FFF9F7]">
                    {t.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#81747C] dark:text-[#C9B7BF]">
                    {t.message}
                  </p>
                </div>
                <button
                  onClick={() => removeToast(t.id)}
                  className="rounded-lg p-1 text-[#81747C] hover:bg-[#F5E9ED] hover:text-[#5B1835] dark:hover:bg-[#2E1520]"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
