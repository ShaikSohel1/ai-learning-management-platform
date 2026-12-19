import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CornerDownLeft } from "lucide-react";
import AuthLayout from "../components/common/AuthLayout";
import Input from "../components/common/Input";
import LoadingButton from "../components/common/LoadingButton";
import SuccessCard from "../components/common/SuccessCard";
import ToastNotification from "../components/common/ToastNotification";
import passwordService from "../services/passwordService";

export function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setToast({ type: "error", message: "Please enter a valid email address." });
      return;
    }

    setLoading(true);
    setToast(null);

    try {
      const res = await passwordService.sendResetEmail(email);
      setSubmitted(true);
      setToast({ type: "success", message: res.message });
    } catch (err) {
      console.error("Forgot password error:", err);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-6 py-12">
        <div className="w-full max-w-[420px]">
          <SuccessCard
            title="Check Your Email"
            description="If an account exists for this email address, a password reset link has been sent. Please check your inbox and follow the instructions."
            actionText="Return to Log in"
            onAction={() => navigate("/login")}
          />
        </div>
      </div>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your work email and we'll send a recovery link."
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

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="jane@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="mt-2 flex justify-center">
          <LoadingButton
            type="submit"
            variant="primary"
            className="px-6"
            loading={loading}
            loadingText="Sending link..."
          >
            <span>Send reset link</span>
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

export default ForgotPassword;
