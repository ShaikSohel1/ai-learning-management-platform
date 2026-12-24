import React, { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

export function PasswordInput({
  label = "Password",
  value,
  onChange,
  placeholder = "••••••••",
  required = true,
  optional = false,
  error = "",
  name = "password",
  id,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || name;
  const errorId = error && inputId ? `${inputId}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-medium tracking-wide text-ink-secondary"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-red-500" aria-hidden="true">
              *
            </span>
          )}
          {!required && optional && (
            <span className="ml-1 text-[11px] font-normal text-ink-muted">
              (Optional)
            </span>
          )}
        </label>
      )}
      <div className="relative flex items-center">
        <Lock size={16} className="pointer-events-none absolute left-3 text-ink-muted" />
        <input
          id={inputId}
          name={name}
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          aria-required={required ? "true" : undefined}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={errorId}
          className={`h-9 w-full rounded-lg border bg-surface pr-9.5 pl-9.5 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 focus:outline-none focus-visible:ring-1 ${
            error
              ? "border-red-500 hover:border-red-500 focus:border-red-500 focus-visible:ring-red-500"
              : "border-hairline hover:border-hairline-hover focus:border-ink-tertiary focus-visible:ring-ink/25"
          }`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-2.5 flex cursor-pointer items-center rounded p-1 text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-[11.5px] text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default PasswordInput;
