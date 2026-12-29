import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { ToastMessage } from '../../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      className="fixed bottom-20 right-4 z-[90] flex flex-col gap-2.5 lg:bottom-6 lg:right-6 pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const styles = {
            volt: {
              border: 'border-[#C6FF00]/45',
              icon: <CheckCircle2 className="h-5 w-5 text-[#C6FF00] shrink-0" />,
              bar: 'bg-[#C6FF00]',
            },
            amber: {
              border: 'border-[#F59E0B]/45',
              icon: <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0" />,
              bar: 'bg-[#F59E0B]',
            },
            crimson: {
              border: 'border-[#EF4444]/45',
              icon: <XCircle className="h-5 w-5 text-[#EF4444] shrink-0" />,
              bar: 'bg-[#EF4444]',
            },
            info: {
              border: 'border-sky-400/40',
              icon: <Info className="h-5 w-5 text-sky-400 shrink-0" />,
              bar: 'bg-sky-400',
            },
          }[toast.variant];

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 rounded-xl border ${styles.border} bg-[#12151B]/95 px-4 py-3 shadow-2xl backdrop-blur-md min-w-[260px] max-w-[360px]`}
            >
              <span className={`absolute left-0 top-0 bottom-0 w-1 ${styles.bar}`} />
              <div className="mt-0.5 pl-1">{styles.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#F5F7FA]">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-[#94A3B8]">{toast.description}</p>
                )}
              </div>
              <button
                onClick={() => onDismiss(toast.id)}
                className="text-[#94A3B8] hover:text-white transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
