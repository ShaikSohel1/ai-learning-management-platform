import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, CornerDownLeft } from "lucide-react";

import useAuth from "../hooks/useAuth";
import { extractApiError } from "../services/api";
import AuthLayout from "../components/common/AuthLayout";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import PasswordInput from "../components/common/PasswordInput";
import ToastNotification from "../components/common/ToastNotification";

export function GetStartedPage() {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      await register({ name, email, password, department, designation });
      setSuccessMsg("Account created! Redirecting you to sign in...");
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      setError(extractApiError(err, "Could not create your account."));
    } finally {
      setLoading(false);
    }
  };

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
      {successMsg && (
        <ToastNotification
          message={successMsg}
          type="success"
          onClose={() => setSuccessMsg("")}
        />
      )}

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

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <Input
          id="register-name"
          label="Full Name"
          type="text"
          placeholder="Jane Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="register-department"
            label="Department"
            type="text"
            placeholder="Engineering"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
          />
          <Input
            id="register-designation"
            label="Designation"
            type="text"
            placeholder="Backend Engineer"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            required
          />
        </div>

        <Input
          id="register-email"
          label="Work Email"
          type="email"
          placeholder="jane@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          placeholder="Create a strong password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="mt-3 flex flex-col gap-2.5">
          <Button type="submit" variant="primary" loading={loading} className="w-full px-6">
            <span>Create account</span>
            {!loading && (
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-white/15 text-white dark:bg-zinc-200 dark:text-zinc-900">
                <CornerDownLeft size={10} />
              </span>
            )}
          </Button>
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
