import React, { useEffect, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { CornerDownLeft, Sparkles } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { extractApiError } from "../services/api";
import AuthLayout from "../components/common/AuthLayout";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import PasswordInput from "../components/common/PasswordInput";
import ToastNotification from "../components/common/ToastNotification";

function Login() {
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get("mode") === "register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setIsRegister(searchParams.get("mode") === "register");
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (isRegister) {
        await register({ name, email, password, department, designation });
        setSuccessMsg("Registration successful! Please sign in with your credentials.");
        setIsRegister(false);
      } else {
        await login(email, password);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(extractApiError(err, "Authentication failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={isRegister ? "Create your Tracepath account" : "Log in to Tracepath"}
      footer={
        <div className="flex flex-col items-center gap-2">
          <div>
            {isRegister ? "Already have an account? " : "New to Tracepath? "}
            <button
              type="button"
              onClick={() => {
                setError("");
                setIsRegister(!isRegister);
              }}
              className="cursor-pointer font-medium text-accent-label transition-opacity hover:opacity-80"
            >
              {isRegister ? "Log in instead" : "Create an account"}
            </button>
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
        <button
          type="button"
          onClick={() => {
            setError("");
            setIsRegister(!isRegister);
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-hairline-hover hover:bg-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
        >
          <Sparkles size={14} className="text-accent" />
          {isRegister ? "Sign in with existing account" : "Create a new workspace account"}
        </button>
      </div>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-hairline" />
        <span className="text-xs text-ink-muted">or</span>
        <div className="h-px flex-1 bg-hairline" />
      </div>

      {successMsg && (
        <ToastNotification message={successMsg} type="success" onClose={() => setSuccessMsg("")} />
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {isRegister && (
          <>
            <Input
              id="name"
              label="Full Name"
              type="text"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                id="department"
                label="Department"
                type="text"
                placeholder="Engineering"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
              <Input
                id="designation"
                label="Designation"
                type="text"
                placeholder="Backend Engineer"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                required
              />
            </div>
          </>
        )}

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
            <label htmlFor="login-password" className="text-xs font-medium tracking-wide text-ink-secondary">
              Password
            </label>
            {!isRegister && (
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-accent-label no-underline transition-opacity hover:opacity-80"
              >
                Forgot password?
              </Link>
            )}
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
          <Button type="submit" variant="primary" loading={loading} className="px-6">
            <span>{isRegister ? "Create account" : "Continue"}</span>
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

export default Login;
