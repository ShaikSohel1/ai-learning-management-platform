import React from "react";

/**
 * Renders a word with subtle pixel-glyph accents on specific character indices.
 */
export function PixelWord({ text, accentIndices = [], className = "" }) {
  return (
    <span className={`inline ${className}`}>
      {Array.from(text).map((char, idx) =>
        accentIndices.includes(idx) ? (
          <span
            key={idx}
            className="align-baseline font-pixel text-[0.9em] font-normal tracking-[-0.02em]"
          >
            {char}
          </span>
        ) : (
          <React.Fragment key={idx}>{char}</React.Fragment>
        )
      )}
    </span>
  );
}
