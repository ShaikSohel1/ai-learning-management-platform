import React from "react";
import { motion } from "framer-motion";

const VARIANT_CLASSES = {
  primary:
    "bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 font-medium border border-transparent",
  glow:
    "bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 font-medium border border-transparent",
  secondary:
    "bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 dark:bg-[#121317] dark:text-zinc-100 dark:border-white/15 dark:hover:bg-white/10 dark:hover:border-white/25 font-medium",
  outline:
    "bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 dark:bg-[#121317] dark:text-zinc-100 dark:border-white/15 dark:hover:bg-white/10 dark:hover:border-white/25 font-medium",
  danger:
    "bg-danger/10 text-danger font-medium border border-danger/25 hover:bg-danger/15",
  ghost:
    "bg-transparent text-ink-secondary font-medium border border-transparent hover:text-ink hover:bg-elevated",
};

const SIZE_CLASSES = {
  sm: "px-3 py-1.5 text-[13px] rounded-lg",
  md: "px-4 py-2 text-sm rounded-lg",
  lg: "px-5 py-2.5 text-[15px] rounded-lg",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  disabled = false,
  loading = false,
  onClick,
  className = "",
  type = "button",
  ...rest
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <motion.button
      whileHover={disabled || loading ? {} : { opacity: 0.94 }}
      whileTap={disabled || loading ? {} : { scale: 0.98 }}
      transition={{ duration: 0.12 }}
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-sans tracking-[-0.01em] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/30 disabled:cursor-not-allowed disabled:opacity-55 ${variantClass} ${sizeClass} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : Icon ? (
        <Icon size={size === "sm" ? 14 : size === "lg" ? 18 : 16} />
      ) : null}
      {children}
    </motion.button>
  );
}

export default Button;
