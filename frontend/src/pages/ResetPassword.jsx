import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { AlertOctagon, CornerDownLeft } from "lucide-react";
import AuthLayout from "../components/common/AuthLayout";
import PasswordInput from "../components/common/PasswordInput";
import PasswordStrengthMeter from "../components/common/PasswordStrengthMeter";
import LoadingButton from "../components/common/LoadingButton";
import SuccessCard from "../components/common/SuccessCard";
import ToastNotification from "../components/common/ToastNotification";
import { extractApiError } from "../services/api";
import passwordService from "../services/passwordService";

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifyingSession, setVerifyingSession] = useState(true);
  const [invalidLink, setInvalidLink] = useState(false);
  const [invalidReason, setInvalidReason] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [toast, setToast] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    async function checkTokenValidity() {
      if (!token) {
        if (mounted) {
          setInvalidLink(true);
          setInvalidReason("No recovery token was provided in the URL.");
          setVerifyingSession(false);
        }
        return;
      }

      try {
        const res = await passwordService.validateResetToken(token);
        if (mounted) {
          if (res.valid) {
            setUserEmail(res.email || "");
            setInvalidLink(false);
          } else {
            setInvalidLink(true);
            if (res.reason === "expired") {
              setInvalidReason("This password reset link has expired (30-minute limit).");
            } else if (res.reason === "used") {
              setInvalidReason("This password reset link has already been used.");
            } else {
              setInvalidReason("This password reset link is invalid or malformed.");
            }
          }
          setVerifyingSession(false);
        }
      } catch (err) {
        console.error("Token validation error:", err);
        if (mounted) {
          setInvalidLink(true);
          setInvalidReason("Unable to validate security token.");
          setVerifyingSession(false);
        }
      }
    }

    checkTokenValidity();

    return () => {
      mounted = false;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setToast(null);

    if (newPassword.length < 8) {
      setToast({ type: "error", message: "Password must be at least 8 characters long." });
      return;
    }

    if (newPassword !== confirmPassword) {
      setToast({ type: "error", message: "Passwords do not match." });
      return;
    }

    setLoading(true);

    try {
      await passwordService.resetPassword(token, newPassword, confirmPassword);
      setSuccess(true);
    } catch (err) {
      console.error("Password update error:", err);
      setToast({
        type: "error",
        message: extractApiError(err, "Failed to reset password."),
      });
    } finally {
      setLoading(false);
    }
  };

  if (verifyingSession) {
    return (
      <AuthLayout title="Verifying link" subtitle="Checking your security reset token..." />
    );
  }

  if (invalidLink) {
    return (
      <AuthLayout
        title="Invalid or expired link"
        subtitle={invalidReason || "This password reset link is invalid or has expired."}
        footer={
          <Link to="/login" className="text-ink-secondary no-underline hover:text-ink">
            ← Back to Log in
          </Link>
        }
      >
        <div className="mb-5 flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-danger/25 bg-danger/10 text-danger">
            <AlertOctagon size={24} />
          </div>
        </div>
        <div className="flex justify-center">
          <Link to="/forgot-password" className="no-underline">
            <LoadingButton variant="primary" className="px-6">
              Request New Reset Link
            </LoadingButton>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-6 py-12">
        <div className="w-full max-w-[420px]">
          <SuccessCard
            title="Password Updated!"
            description="Your password has been successfully updated across your account. You can now sign in with your new password."
            actionText="Sign In with New Password"
            onAction={() => navigate("/login")}
          />
        </div>
      </div>
    );
  }

  return (
    <AuthLayout
      title="Create new password"
      subtitle={`Set a strong password for ${userEmail || "your account"}`}
      footer={
        <Link
          to="/login"
          className="font-medium text-accent-label no-underline transition-opacity hover:opacity-80"
        >
          ← Back to Log in
        </Link>
      }
    >
      <ToastNotification
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <PasswordInput
          id="newPassword"
          name="newPassword"
          label="New Password"
          placeholder="At least 8 characters"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
        />

        <PasswordStrengthMeter password={newPassword} />

        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm New Password"
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <div className="mt-4 flex justify-center">
          <LoadingButton
            type="submit"
            variant="primary"
            className="px-6"
            loading={loading}
            loadingText="Updating password..."
          >
            <span>Update password</span>
            {!loading && (
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-white/15 text-white dark:bg-zinc-200 dark:text-zinc-900">
                <CornerDownLeft size={10} />
              </span>
            )}
          </LoadingButton>
        </div>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
