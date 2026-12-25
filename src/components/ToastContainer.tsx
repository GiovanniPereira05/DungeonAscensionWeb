import React from 'react';
import { useGameStore } from '../state/useGameStore';

export const ToastContainer: React.FC = () => {
  const { toasts } = useGameStore();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item toast-item--${toast.tone}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
};
