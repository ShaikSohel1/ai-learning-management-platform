import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CheckCircle2, CornerDownLeft, Mail } from "lucide-react";

import useAuth from "../hooks/useAuth";
import { resendVerification } from "../services/authService";
import { extractApiError } from "../services/api";
import AuthLayout from "../components/common/AuthLayout";
import Button from "../components/common/Button";
import DemoWorkspaceButton from "../components/common/DemoWorkspaceButton";
import Input from "../components/common/Input";
import PasswordInput from "../components/common/PasswordInput";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "upper", label: "1 uppercase letter (A–Z)", test: (v) => /[A-Z]/.test(v) },
  { id: "lower", label: "1 lowercase letter (a–z)", test: (v) => /[a-z]/.test(v) },
  { id: "number", label: "1 number (0–9)", test: (v) => /\d/.test(v) },
  {
    id: "special",
    label: "1 special character (!@#$%^&*)",
    test: (v) => /[^a-zA-Z0-9]/.test(v),
  },
];

export function GetStartedPage() {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  // Post-signup verification pending state
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");

  const { register } = useAuth();

  const passwordChecks = useMemo(
    () => PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(password) })),
    [password]
  );

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateFields = () => {
    const errors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.name = "Full name is required";
    } else if (trimmedName.length < 2) {
      errors.name = "Full name must be at least 2 characters";
    } else if (trimmedName.length > 100) {
      errors.name = "Full name must not exceed 100 characters";
    }

    if (department.trim().length > 100) {
      errors.department = "Department must not exceed 100 characters";
    }

    if (designation.trim().length > 100) {
      errors.designation = "Designation must not exceed 100 characters";
    }

    if (!trimmedEmail) {
      errors.email = "Work email is required";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (passwordChecks.some((rule) => !rule.met)) {
      errors.password =
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character";
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const errors = validateFields();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      await register({
        name: name.trim(),
        email: normalizedEmail,
        password,
        department: department.trim(),
        designation: designation.trim(),
      });
      setRegisteredEmail(normalizedEmail);
    } catch (err) {
      setError(extractApiError(err, "Could not create your account."));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!registeredEmail) return;
    setResendLoading(true);
    setResendMessage("");
    setResendError("");
    try {
      const res = await resendVerification(registeredEmail);
      setResendMessage(res?.message || "Verification email sent. Please check your inbox.");
    } catch (err) {
      setResendError(extractApiError(err, "Could not resend verification email."));
    } finally {
      setResendLoading(false);
    }
  };

  if (registeredEmail) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="We sent a verification link to activate your Tracepath account."
        footer={
          <div className="flex flex-col items-center gap-2">
            <Link
              to="/"
              className="text-ink-muted no-underline transition-colors hover:text-ink"
            >
              Back to overview →
            </Link>
          </div>
        }
      >
        <div className="rounded-2xl border border-hairline bg-surface p-5 text-center">
          <div className="mx-auto mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
            <Mail size={18} />
          </div>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Click the verification link sent to{" "}
            <span className="font-medium text-ink">{registeredEmail}</span> to verify your email and sign in.
          </p>

          {resendMessage && (
            <div className="mt-4 rounded-lg border border-emerald/25 bg-emerald/10 px-3 py-2 text-xs text-emerald">
              {resendMessage}
            </div>
          )}

          {resendError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs text-danger"
            >
              {resendError}
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            <Button
              type="button"
              variant="secondary"
              loading={resendLoading}
              onClick={handleResendVerification}
              className="w-full"
            >
              Resend verification email
            </Button>
            <Link to="/login" className="block no-underline">
              <Button type="button" variant="primary" className="w-full">
                Go to Log in
                <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your Tracepath account"
      subtitle="Start tracking courses, mastery, and AI-guided reviews."
      footer={
        <div className="flex flex-col items-center gap-2">
          <div>
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-accent-label no-underline transition-opacity hover:opacity-80"
            >
              Log in instead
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
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
        >
          {error}
        </div>
      )}

      <div className="mb-5 flex flex-col gap-1.5 rounded-xl border border-hairline bg-surface p-3.5 text-xs text-ink-secondary">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={14} className="shrink-0 text-emerald" />
          <span>Full course catalog & syllabus explorer</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 size={14} className="shrink-0 text-emerald" />
          <span>AI Tutor & Knowledge Base workspace</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 size={14} className="shrink-0 text-emerald" />
          <span>Mastery velocity & quiz accuracy tracking</span>
        </div>
      </div>

      <p className="mb-3 text-[11.5px] text-ink-muted">
        <span className="text-red-500" aria-hidden="true">
          *
        </span>{" "}
        Required fields
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        <Input
          id="register-name"
          label="Full Name"
          type="text"
          placeholder="Jane Doe"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearFieldError("name");
          }}
          error={fieldErrors.name}
          required
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="register-department"
            label="Department"
            type="text"
            placeholder="Engineering"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              clearFieldError("department");
            }}
            error={fieldErrors.department}
            optional
          />
          <Input
            id="register-designation"
            label="Designation"
            type="text"
            placeholder="Backend Engineer"
            value={designation}
            onChange={(e) => {
              setDesignation(e.target.value);
              clearFieldError("designation");
            }}
            error={fieldErrors.designation}
            optional
          />
        </div>

        <Input
          id="register-email"
          label="Work Email"
          type="email"
          placeholder="jane@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
          error={fieldErrors.email}
          required
        />

        <div className="flex flex-col gap-2">
          <PasswordInput
            id="register-password"
            name="password"
            label="Password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError("password");
            }}
            error={fieldErrors.password}
            required
          />

          <ul
            aria-label="Password requirements"
            className="grid grid-cols-1 gap-1 rounded-lg border border-hairline bg-surface/60 px-3 py-2 text-[11.5px] sm:grid-cols-2"
          >
            {passwordChecks.map((rule) => (
              <li
                key={rule.id}
                className={`flex items-center gap-1.5 transition-colors ${
                  rule.met ? "text-emerald" : "text-ink-muted"
                }`}
              >
                {rule.met ? (
                  <Check size={12} className="shrink-0" />
                ) : (
                  <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-50" />
                )}
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={demoLoading}
            className="w-full px-6"
          >
            <span>Create account</span>
            {!loading && (
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-white/15 text-white dark:bg-zinc-200 dark:text-zinc-900">
                <CornerDownLeft size={10} />
              </span>
            )}
          </Button>

          <DemoWorkspaceButton
            showHint
            disabled={loading}
            onError={setError}
            onLoadingChange={setDemoLoading}
            className="w-full px-6"
          />

          <Link
            to="/pricing"
            className="inline-flex items-center justify-center gap-1 text-xs font-medium text-ink-muted no-underline transition-colors hover:text-ink"
          >
            Compare plans
            <ArrowRight size={12} />
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export default GetStartedPage;
