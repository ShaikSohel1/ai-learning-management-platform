import React from "react";

export function Input({
  label,
  id,
  name,
  icon: Icon,
  required = false,
  optional = false,
  error = "",
  className = "",
  wrapperClassName = "",
  ...props
}) {
  const inputId = id || name;
  const errorId = error && inputId ? `${inputId}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClassName}`}>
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
        {Icon && (
          <span className="pointer-events-none absolute left-3 text-ink-muted">
            <Icon size={16} />
          </span>
        )}
        <input
          id={inputId}
          name={name}
          required={required}
          aria-required={required ? "true" : undefined}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={errorId}
          className={`h-9 w-full rounded-lg border bg-surface text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 focus:outline-none focus-visible:ring-1 ${
            error
              ? "border-red-500 hover:border-red-500 focus:border-red-500 focus-visible:ring-red-500"
              : "border-hairline hover:border-hairline-hover focus:border-ink-tertiary focus-visible:ring-ink/25"
          } ${Icon ? "pl-9.5 pr-3" : "px-3"} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-[11.5px] text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
