import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CornerDownLeft, Sparkles } from "lucide-react";

import useAuth from "../hooks/useAuth";
import { extractApiError } from "../services/api";
import AuthLayout from "../components/common/AuthLayout";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import PasswordInput from "../components/common/PasswordInput";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(extractApiError(err, "Authentication failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Log in to Tracepath"
      subtitle="Sign in to continue to your learning workspace."
      footer={
        <div className="flex flex-col items-center gap-2">
          <div>
            New to Tracepath?{" "}
            <Link
              to="/get-started"
              className="font-medium text-accent-label no-underline transition-opacity hover:opacity-80"
            >
              Create an account
            </Link>
          </div>
          <Link
            to="/"
            className="text-ink-muted no-underline transition-colors hover:text-ink"
          >
            Back to overview →
          </Link>
        </div>
      }
    >
      <div className="flex justify-center">
        <Link
          to="/get-started"
          className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-medium text-ink no-underline transition-colors hover:border-hairline-hover hover:bg-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
        >
          <Sparkles size={14} className="text-accent" />
          Create a new workspace account
        </Link>
      </div>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-hairline" />
        <span className="text-xs text-ink-muted">or</span>
        <div className="h-px flex-1 bg-hairline" />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <Input
          id="login-email"
          label="Email"
          type="email"
          placeholder="jane@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-xs font-medium tracking-wide text-ink-secondary"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-accent-label no-underline transition-opacity hover:opacity-80"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            label=""
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="mt-3 flex justify-center">
          <Button type="submit" variant="primary" loading={loading} className="w-full px-6">
            <span>Continue</span>
            {!loading && (
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-white/15 text-white dark:bg-zinc-200 dark:text-zinc-900">
                <CornerDownLeft size={10} />
              </span>
            )}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}

export default LoginPage;
