import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";

import useAuth from "../../hooks/useAuth";
import { extractApiError } from "../../services/api";
import Button from "./Button";

export function DemoWorkspaceButton({
  size = "md",
  showHint = false,
  disabled = false,
  onError,
  onLoadingChange,
  className = "",
}) {
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState("");
  const { demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleDemoLogin = async () => {
    setLocalError("");
    onError?.("");
    setLoading(true);
    onLoadingChange?.(true);

    try {
      await demoLogin();
      navigate("/dashboard");
    } catch (err) {
      const status = err?.response?.status;
      const msg =
        status === 401 || status === 404
          ? "Demo login endpoint is not active on the running backend yet. Restart the local backend server to enable /api/auth/demo-login."
          : extractApiError(err, "Demo login is currently unavailable.");
      if (onError) {
        onError(msg);
      } else {
        setLocalError(msg);
      }
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  };

  return (
    <div className={showHint ? "flex flex-col gap-2.5" : "inline-flex flex-col items-center"}>
      <Button
        type="button"
        variant="secondary"
        size={size}
        icon={Sparkles}
        loading={loading}
        disabled={disabled}
        onClick={handleDemoLogin}
        className={className}
      >
        <span>{loading ? "Opening Demo..." : "Try Demo Workspace"}</span>
      </Button>

      {showHint && (
        <p className="text-center font-mono text-[11px] text-ink-muted">
          Demo: demo@tracepath.app — instant sample workspace
        </p>
      )}

      {!onError && localError && (
        <p role="alert" className="mt-1.5 text-center text-xs text-danger">
          {localError}
        </p>
      )}
    </div>
  );
}

export default DemoWorkspaceButton;
