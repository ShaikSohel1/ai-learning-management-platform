import React from "react";

export function Input({
  label,
  id,
  name,
  icon: Icon,
  className = "",
  wrapperClassName = "",
  ...props
}) {
  const inputId = id || name;

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-medium tracking-wide text-ink-secondary"
        >
          {label}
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
          className={`h-9 w-full rounded-lg border border-hairline bg-surface text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 hover:border-hairline-hover focus:border-ink-tertiary focus:outline-none focus-visible:ring-1 focus-visible:ring-ink/25 ${
            Icon ? "pl-9.5 pr-3" : "px-3"
          } ${className}`}
          {...props}
        />
      </div>
    </div>
  );
}

export default Input;
