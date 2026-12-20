import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl bg-white p-4 shadow-lg ring-1 ${
              isSuccess
                ? 'ring-emerald-200'
                : isError
                  ? 'ring-red-200'
                  : 'ring-[#176B45]/20'
            }`}
          >
            <div
              className={`mt-0.5 shrink-0 ${
                isSuccess
                  ? 'text-[#176B45]'
                  : isError
                    ? 'text-red-600'
                    : 'text-[#F4A340]'
              }`}
              aria-hidden="true"
            >
              {isSuccess ? (
                <CheckCircle2 size={20} />
              ) : isError ? (
                <AlertCircle size={20} />
              ) : (
                <Info size={20} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#202820]">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#202820]/70">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label={`Dismiss ${toast.title}`}
              className="rounded-lg p-1 text-[#202820]/45 transition-colors hover:bg-[#F8FAF7] hover:text-[#202820] cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
