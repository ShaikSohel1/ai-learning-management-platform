import React from "react";

export function PasswordStrengthMeter({ password = "" }) {
  const calculateStrength = (pass) => {
    let score = 0;
    if (!pass) return { score: 0, label: "", textClass: "text-transparent", barClass: "bg-transparent", percent: 0 };

    if (pass.length >= 8) score += 1;
    if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) score += 1;
    if (/\d/.test(pass)) score += 1;
    if (/[^a-zA-Z0-9]/.test(pass)) score += 1;

    switch (score) {
      case 1:
        return { score: 1, label: "Weak", textClass: "text-danger", barClass: "bg-danger", percent: 25 };
      case 2:
        return { score: 2, label: "Fair", textClass: "text-amber", barClass: "bg-amber", percent: 50 };
      case 3:
        return { score: 3, label: "Good", textClass: "text-info", barClass: "bg-info", percent: 75 };
      case 4:
        return { score: 4, label: "Strong", textClass: "text-emerald", barClass: "bg-emerald", percent: 100 };
      default:
        return { score: 0, label: "Too Short", textClass: "text-danger", barClass: "bg-danger", percent: 10 };
    }
  };

  const strength = calculateStrength(password);

  if (!password) return null;

  return (
    <div className="mt-2 mb-4">
      <div className="mb-1.5 flex items-center justify-between text-xs text-ink-muted">
        <span>Password Strength:</span>
        <span className={`font-semibold ${strength.textClass}`}>{strength.label}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
        <div
          className={`h-full rounded-full transition-all duration-300 ${strength.barClass}`}
          style={{ width: `${strength.percent}%` }}
        />
      </div>
    </div>
  );
}

export default PasswordStrengthMeter;
