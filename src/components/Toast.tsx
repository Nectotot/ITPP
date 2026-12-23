import React from 'react';
import { CheckCircle2, AlertCircle, Bell, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  kind: 'success' | 'info' | 'error';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  if (!toast) return null;

  const styles = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    info: 'border-blue-200 bg-blue-50 text-blue-900',
    error: 'border-rose-200 bg-rose-50 text-rose-900',
  }[toast.kind];

  const Icon = {
    success: CheckCircle2,
    info: Bell,
    error: AlertCircle,
  }[toast.kind];

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md">
      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${styles}`}
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="flex-1 leading-snug font-medium">{toast.text}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть уведомление"
          className="rounded p-0.5 opacity-70 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
