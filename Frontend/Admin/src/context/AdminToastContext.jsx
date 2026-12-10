import React, { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);

export const AdminToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toast = {
    success: (msg) => addToast(msg, "success"),
    error: (msg) => addToast(msg, "error"),
    info: (msg) => addToast(msg, "info"),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        style={{
          position: "fixed",
          top: "18px",
          right: "18px",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          maxWidth: "340px",
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              padding: "12px 16px",
              borderRadius: "10px",
              fontSize: "13.5px",
              fontWeight: 600,
              color: t.type === "error" ? "#fff" : "#08090b",
              background:
                t.type === "error"
                  ? "#dc2626"
                  : t.type === "success"
                  ? "#ffc900"
                  : "#f5f3ef",
              boxShadow: "0 10px 24px rgba(8,9,11,0.22)",
              border: "1px solid rgba(8,9,11,0.12)",
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useAdminToast = () => useContext(ToastContext);
