import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';

interface ToastState {
  message: string;
  tone: 'success' | 'error';
  key: number;
}

const ToastContext = createContext<(message: string, tone?: 'success' | 'error') => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | null>(null);

  const show = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setToast({ message, tone, key: Date.now() });
    timerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <div key={toast.key} className="toast" role="status" aria-live="polite">
          {toast.tone === 'error' ? (
            <AlertCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
}
