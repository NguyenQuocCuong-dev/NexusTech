import React from "react";
import { useApp } from "../../context/AppContext";

const TOAST_ICONS: Record<string, string> = {
  success: "check_circle",
  info: "info",
  warning: "local_offer"
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div id="nexus-toast-container" role="status" aria-live="polite" aria-atomic="true">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`nexus-toast ${t.type} show`}
          onClick={() => dismissToast(t.id)}
          style={{ cursor: "pointer" }}
        >
          <span className="material-symbols-outlined nx-icon-20 flex-shrink-0">
            {TOAST_ICONS[t.type] || "info"}
          </span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
};
