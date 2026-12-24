import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

import { resendVerification, verifyEmail } from "../services/authService";
import { extractApiError } from "../services/api";
import AuthLayout from "../components/common/AuthLayout";
import Button from "../components/common/Button";
import Input from "../components/common/Input";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [status, setStatus] = useState(token ? "loading" : "error");
  const [message, setMessage] = useState(
    token ? "" : "Verification token is missing or invalid."
  );

  const [resendEmail, setResendEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMsg, setResendMsg] = useState("");
  const [resendError, setResendError] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Verification token is missing or invalid.");
      return;
    }

    let cancelled = false;
    setStatus("loading");

    verifyEmail(token)
      .then((res) => {
        if (cancelled) return;
        setStatus("success");
        setMessage(
          res?.message || "Email verified successfully. You can now log in."
        );
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus("error");
        setMessage(
          extractApiError(
            err,
            "This verification link is invalid or has expired."
          )
        );
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!resendEmail.trim()) {
      setResendError("Enter your email address to receive a new verification link.");
      return;
    }

    setResendLoading(true);
    setResendMsg("");
    setResendError("");
    try {
      const res = await resendVerification(resendEmail.trim());
      setResendMsg(
        res?.message || "Verification link sent. Please check your inbox."
      );
    } catch (err) {
      setResendError(extractApiError(err, "Could not resend verification link."));
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <AuthLayout
      title={
        status === "loading"
          ? "Verifying your email"
          : status === "success"
            ? "Email verified"
            : "Verification link expired"
      }
      subtitle={
        status === "loading"
          ? "Confirming your Tracepath verification token..."
          : undefined
      }
      footer={
        <Link
          to="/"
          className="text-ink-muted no-underline transition-colors hover:text-ink"
        >
          Back to overview →
        </Link>
      }
    >
      <div className="rounded-2xl border border-hairline bg-surface p-5">
        {status === "loading" && (
          <div className="flex flex-col items-center py-6 text-center">
            <Loader2 size={24} className="animate-spin text-accent" />
            <p className="mt-3 text-sm text-ink-secondary">
              Please wait while we verify your email address...
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center py-2 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald/25 bg-emerald/10 text-emerald">
              <CheckCircle2 size={20} />
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {message}
            </p>
            <Link to="/login" className="mt-5 block w-full no-underline">
              <Button variant="primary" className="w-full">
                Go to Log in
                <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{message}</span>
            </div>

            {resendMsg && (
              <div className="rounded-lg border border-emerald/25 bg-emerald/10 px-3.5 py-2 text-xs text-emerald">
                {resendMsg}
              </div>
            )}

            {resendError && (
              <div
                role="alert"
                className="rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2 text-xs text-danger"
              >
                {resendError}
              </div>
            )}

            <form onSubmit={handleResend} className="flex flex-col gap-3">
              <Input
                id="verify-resend-email"
                label="Email"
                type="email"
                placeholder="jane@company.com"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="primary"
                loading={resendLoading}
                className="w-full"
              >
                Resend verification link
              </Button>
            </form>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}

export default VerifyEmailPage;
