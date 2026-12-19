import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const TONE_MAP = {
  success: "bg-emerald/10 border-emerald/25",
  error: "bg-danger/10 border-danger/25",
  info: "bg-info/10 border-info/25",
};

export function ToastNotification({ message, type = "success", onClose, duration = 5000 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const icons = {
    success: <CheckCircle2 size={16} className="shrink-0 text-emerald" />,
    error: <AlertCircle size={16} className="shrink-0 text-danger" />,
    info: <Info size={16} className="shrink-0 text-info" />,
  };

  const toneClass = TONE_MAP[type] || TONE_MAP.info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-4 flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm text-ink ${toneClass}`}
    >
      <div className="flex items-center gap-2.5">
        {icons[type] || icons.info}
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          type="button"
          aria-label="Dismiss notification"
          className="flex cursor-pointer items-center rounded p-0.5 text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export default ToastNotification;
