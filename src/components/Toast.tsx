import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

type Toast = { id: number; message: string; tone: 'success' | 'info'; action?: { label: string; onClick: () => void } };
const ToastCtx = createContext<(msg: string, opts?: Partial<Omit<Toast, 'id' | 'message'>>) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));
  const push = useCallback((message: string, opts: Partial<Omit<Toast, 'id' | 'message'>> = {}) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, message, tone: opts.tone ?? 'success', action: opts.action }]);
    setTimeout(() => dismiss(id), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex animate-fade-up items-center gap-3 rounded-full bg-forest-900 py-2.5 pl-4 pr-2 text-sm text-cream-50 shadow-lift"
          >
            {t.tone === 'success' ? <CheckCircle2 className="h-4 w-4 text-lime-400" /> : <Info className="h-4 w-4 text-lime-300" />}
            <span>{t.message}</span>
            {t.action && (
              <button
                className="rounded-full px-2 py-1 text-xs font-semibold text-lime-300 hover:bg-white/10"
                onClick={() => {
                  t.action!.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <button aria-label="Dismiss" className="rounded-full p-1 text-cream-50/60 hover:bg-white/10" onClick={() => dismiss(t.id)}>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
