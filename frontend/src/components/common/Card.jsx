import React from "react";
import { motion } from "framer-motion";

const VARIANT_CLASSES = {
  default: "bg-surface border border-hairline",
  hero: "bg-surface border border-hairline-active",
  glow: "bg-surface border border-hairline-active",
  glass: "bg-surface/90 backdrop-blur-md border border-hairline",
  elevated: "bg-elevated border border-hairline",
  outline: "bg-transparent border border-dashed border-hairline-hover",
};

export function Card({
  children,
  className = "",
  onClick,
  variant = "default",
  hoverEffect = false,
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;

  return (
    <motion.div
      whileHover={
        hoverEffect ? { y: -1, transition: { duration: 0.15 } } : undefined
      }
      onClick={onClick}
      className={`min-w-0 rounded-2xl p-4 text-ink transition-colors duration-150 ${
        hoverEffect ? "hover:border-hairline-hover" : ""
      } ${variantClass} ${onClick ? "cursor-pointer" : "cursor-default"} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default Card;
