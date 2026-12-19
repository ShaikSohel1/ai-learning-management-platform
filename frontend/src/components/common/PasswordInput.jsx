import React, { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

export function PasswordInput({
  label = "Password",
  value,
  onChange,
  placeholder = "••••••••",
  required = true,
  name = "password",
  id,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-medium tracking-wide text-ink-secondary"
        >
          {label}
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
          className="h-9 w-full rounded-lg border border-hairline bg-surface pr-9.5 pl-9.5 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 hover:border-hairline-hover focus:border-ink-tertiary focus:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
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
    </div>
  );
}

export default PasswordInput;
