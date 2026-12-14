import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/wallet';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto bg-[#034F46] text-[#FFFFEB] border border-[#FFFFEB]/20 rounded-full px-4 py-3 flex items-center justify-between gap-3 shadow-xl"
          >
            <div className="flex items-center gap-3 min-w-0">
              {isSuccess && (
                <CheckCircle2 className="w-4 h-4 text-[#F6DF78] shrink-0" />
              )}
              {isError && (
                <AlertCircle className="w-4 h-4 text-[#FFA946] shrink-0" />
              )}
              {!isSuccess && !isError && (
                <Info className="w-4 h-4 text-[#F6DF78] shrink-0" />
              )}
              <p className="font-mono-tech text-xs tracking-[0.06em] text-[#FFFFEB] leading-snug">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#FFFFEB]/70 hover:text-[#FFFFEB] p-1 rounded-full transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
