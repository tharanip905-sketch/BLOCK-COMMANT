import React, { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex max-w-sm flex-col gap-2.5">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`glass-card rounded-2xl px-4 py-3 text-sm font-medium shadow-2xl ${
              t.type === 'error'
                ? 'border-[#FF513F]/70 bg-[#2a1219]/95 text-[#ffb4ab]'
                : t.type === 'success'
                ? 'border-emerald-400/50 bg-[#0d2224]/95 text-emerald-200'
                : 'border-[#FF805F]/45 bg-[#111B30]/95 text-[#F5F5F5]'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
