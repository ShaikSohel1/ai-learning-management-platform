import React, { useEffect } from "react";
import { Briefcase, ShieldCheck, X } from "lucide-react";
import useAuth from "../hooks/useAuth";
import Button from "./common/Button";
import Badge from "./common/Badge";
import ThemeToggle from "./common/ThemeToggle";
import DotMatrixBackdrop from "./DotMatrixBackdrop";

export function ProfileModal({ isOpen, onClose }) {
  const { user } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative isolate w-full max-w-[480px] overflow-hidden rounded-2xl border border-hairline bg-surface p-6"
      >
        <DotMatrixBackdrop variant="corner" className="opacity-20 dark:opacity-50" />
        <div className="relative z-10 mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10.5 w-10.5 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 font-mono text-base font-semibold text-accent-label">
              {user?.name ? user.name[0].toUpperCase() : "U"}
            </div>
            <div>
              <h3 id="profile-modal-title" className="text-[1.08rem] font-semibold text-ink">
                {user?.name || "Learner User"}
              </h3>
              <span className="font-mono text-xs text-ink-muted">
                {user?.email || "user@company.com"}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close profile modal"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-5 flex flex-col gap-2.5">
          <div className="rounded-lg border border-hairline bg-elevated px-3.5 py-3">
            <span className="block font-mono text-[0.72rem] text-ink-muted">
              Role &amp; Permission
            </span>
            <div className="mt-1 flex items-center justify-between">
              <strong className="text-sm text-ink">{user?.role || "User"}</strong>
              <Badge variant="verified" icon={ShieldCheck}>
                Verified JWT
              </Badge>
            </div>
          </div>

          <div className="rounded-lg border border-hairline bg-elevated px-3.5 py-3">
            <span className="block font-mono text-[0.72rem] text-ink-muted">
              Department &amp; Designation
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-ink">
              <Briefcase size={15} className="text-accent" />
              {user?.designation || "Enterprise Learner"} • {user?.department || "General"}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-hairline bg-elevated px-3.5 py-3">
            <div>
              <span className="block font-mono text-[0.72rem] text-ink-muted">
                Appearance
              </span>
              <span className="text-sm font-medium text-ink">
                Light, Dark, or System
              </span>
            </div>
            <ThemeToggle />
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={onClose} variant="primary">
            Close Profile
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ProfileModal;
