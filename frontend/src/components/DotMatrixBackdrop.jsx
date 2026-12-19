import React, { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

/**
 * Lightweight canvas-backed burnt-orange halftone dot-matrix component.
 * Renders crisp 60fps halftone particle fields without heavy DOM nodes.
 *
 * Variants:
 * - "horizon": Wide radial dot-matrix glow behind hero / dashboard headers
 * - "orb": 3D-shaded cylindrical/orbital halftone sculpture (also "cylinder" / "glow" alias)
 * - "frame": Rounded halftone perimeter halo around embedded cards, code & AI Tutor
 * - "corner": Subtle corner accent glow for Auth screens & modal headers
 */
export function DotMatrixBackdrop({
  variant = "orb",
  interactive = false,
  fillSquare = false,
  className = "",
}) {
  const canvasRef = useRef(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLight = resolvedTheme === "light";
    const resolvedVariant =
      variant === "cylinder" || variant === "glow" ? "orb" : variant;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasFinePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const canInteract = interactive && resolvedVariant === "orb" && !prefersReducedMotion && hasFinePointer;

    const target = { x: 0, y: 0, hovering: false };
    const current = { x: 0, y: 0 };
    let rafId = null;

    const render = (curX = 0, curY = 0, hoverMix = 0) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const width = parent.clientWidth || 600;
      const height = parent.clientHeight || 360;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (resolvedVariant === "horizon") {
        const spacing = 7;
        const cx = width / 2;
        const cy = height * 0.92;
        const rx = width * 0.56;
        const ry = height * 0.86;

        for (let y = 4; y < height; y += spacing) {
          for (let x = 4; x < width; x += spacing) {
            const dx = (x - cx) / rx;
            const dy = (y - cy) / ry;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 1.05) continue;

            const arc = Math.max(0, 1 - dist);
            const band = Math.sin(dist * Math.PI * 1.15) * 0.32 + 0.68;
            const alpha = isLight
              ? Math.min(0.65, arc * arc * band * 0.75)
              : Math.min(0.84, arc * arc * band * 0.95);
            if (alpha < 0.04) continue;

            const r = 0.75 + arc * 1.3;
            if (isLight) {
              ctx.fillStyle =
                arc > 0.4
                  ? `rgba(234, 88, 12, ${alpha.toFixed(3)})`
                  : `rgba(113, 113, 122, ${(alpha * 0.75).toFixed(3)})`;
            } else {
              const green = Math.round(78 + arc * 54);
              ctx.fillStyle = `rgba(249, ${green}, 22, ${alpha.toFixed(3)})`;
            }
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        return;
      }

      if (resolvedVariant === "frame") {
        const spacing = 6;
        const padX = Math.max(20, width * 0.075);
        const padY = Math.max(20, height * 0.075);
        const halfW = width / 2 - padX * 0.35;
        const halfH = height / 2 - padY * 0.35;
        const cornerR = 18;

        for (let y = 4; y < height; y += spacing) {
          for (let x = 4; x < width; x += spacing) {
            const px = Math.abs(x - width / 2) - (halfW - cornerR);
            const py = Math.abs(y - height / 2) - (halfH - cornerR);
            const outDist =
              Math.sqrt(Math.max(px, 0) ** 2 + Math.max(py, 0) ** 2) +
              Math.min(Math.max(px, py), 0) -
              cornerR;

            // Band glowing along rounded border halo
            const haloDist = Math.abs(outDist);
            const maxSpan = Math.max(padX, padY) * 1.1;
            if (haloDist > maxSpan) continue;

            const norm = 1 - haloDist / maxSpan;
            const alpha = norm * norm * (isLight ? 0.55 : 0.62);
            if (alpha < 0.04) continue;

            ctx.fillStyle = isLight
              ? norm > 0.45
                ? `rgba(234, 88, 12, ${alpha.toFixed(3)})`
                : `rgba(113, 113, 122, ${(alpha * 0.7).toFixed(3)})`
              : `rgba(234, 88, 12, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, 0.7 + norm * 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        return;
      }

      if (resolvedVariant === "corner") {
        const spacing = 6;
        const corners = [
          { cx: width * 0.88, cy: height * 0.14, r: Math.min(width, height) * 0.42 },
          { cx: width * 0.12, cy: height * 0.88, r: Math.min(width, height) * 0.34 },
        ];

        for (let y = 4; y < height; y += spacing) {
          for (let x = 4; x < width; x += spacing) {
            let bestFalloff = 0;
            for (const c of corners) {
              const d = Math.hypot(x - c.cx, y - c.cy);
              if (d < c.r) {
                bestFalloff = Math.max(bestFalloff, 1 - d / c.r);
              }
            }
            if (bestFalloff <= 0) continue;

            const alpha = bestFalloff * bestFalloff * (isLight ? 0.55 : 0.65);
            if (alpha < 0.04) continue;

            ctx.fillStyle = isLight
              ? `rgba(234, 88, 12, ${alpha.toFixed(3)})`
              : `rgba(249, 115, 22, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, 0.7 + bestFalloff * 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        return;
      }

      // Default "orb": sculpted 3D cylindrical/orbital halftone cluster
      const spacing = fillSquare ? 5.6 : 4.6;
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.36;
      const cylRx = radius * 0.64;
      const cylHalfH = radius * 0.62;
      const capRy = radius * 0.21;

      const tiltX = curX;
      const tiltY = curY;
      const topShiftX = tiltX * 14;
      const topY = cy - cylHalfH * 0.74 + tiltY * 8;
      const botShiftX = -tiltX * 4;
      const botY = cy + cylHalfH * 0.74 - tiltY * 3;
      const dynamicCapRy = capRy * (1 + tiltY * 0.26);
      const specCenter = -0.35 + tiltX * 0.55;
      const mx = cx + tiltX * (width * 0.42);
      const my = cy + tiltY * (height * 0.42);
      const magnetR = radius * 0.95;

      // Subtle radial amber glow shifting toward cursor direction
      if (canInteract) {
        const glowCx = cx + tiltX * 34;
        const glowCy = cy + tiltY * 24;
        const glowR = fillSquare ? Math.max(width, height) * 0.62 : radius * 1.45;
        const glow = ctx.createRadialGradient(glowCx, glowCy, 0, glowCx, glowCy, glowR);
        const peakAlpha = isLight ? 0.08 + hoverMix * 0.06 : 0.14 + hoverMix * 0.1;
        glow.addColorStop(0, `rgba(249, 115, 22, ${peakAlpha.toFixed(3)})`);
        glow.addColorStop(0.55, `rgba(234, 88, 12, ${(peakAlpha * 0.35).toFixed(3)})`);
        glow.addColorStop(1, "rgba(234, 88, 12, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      const startPad = fillSquare ? 6 : 4;
      const endX = fillSquare ? width - 4 : width;
      const endY = fillSquare ? height - 4 : height;

      for (let y = startPad; y < endY; y += spacing) {
        for (let x = startPad; x < endX; x += spacing) {
          const orbDx = x - (cx - tiltX * 6);
          const orbDy = y - (cy - tiltY * 5);
          const dist = Math.hypot(orbDx, orbDy);
          if (!fillSquare && dist > radius * 1.42) continue;

          // Interpolated 3D axis offset along cylinder height for smooth tilt
          const t = Math.max(0, Math.min(1, (y - topY) / Math.max(1, botY - topY)));
          const axisX = cx + topShiftX * (1 - t) + botShiftX * t;
          const dxTop = x - (cx + topShiftX);
          const dxAxis = x - axisX;

          const topCapNorm =
            (dxTop / cylRx) ** 2 + ((y - topY) / Math.max(1, dynamicCapRy)) ** 2;
          const bottomCurve =
            botY +
            Math.sqrt(Math.max(0, 1 - (dxAxis / cylRx) ** 2)) * dynamicCapRy;
          const inWall =
            Math.abs(dxAxis) <= cylRx &&
            y >= topY &&
            y <= bottomCurve;

          let intensity = 0;

          if (topCapNorm <= 1) {
            const rim = Math.max(0, 1 - topCapNorm);
            intensity = 0.58 + rim * 0.35 + tiltY * 0.08;
          } else if (inWall) {
            // Dynamic cylindrical shading + horizontal disk grooves
            const nx = dxAxis / cylRx;
            const specular = Math.max(0, 1 - Math.abs(nx - specCenter) * 0.9);
            const tierGroove =
              0.72 + 0.28 * Math.cos(((y - topY) / Math.max(1, botY - topY)) * Math.PI * 1.65 * 3.1);
            intensity = Math.max(0.22, specular * 0.95 * tierGroove);
          } else if (fillSquare) {
            // Full square orange dot-matrix field surrounding the 3D cylinder
            const radial = Math.max(0, 1 - dist / (Math.max(width, height) * 0.72));
            const ripple = 0.55 + 0.45 * Math.sin((dist / radius) * 11);
            intensity = 0.16 + radial * radial * ripple * 0.28;
          } else {
            // Concentric orbital halftone ring field around sculpture
            const radial = Math.max(0, 1 - dist / (radius * 1.38));
            const ripple = 0.55 + 0.45 * Math.sin((dist / radius) * 14);
            intensity = radial * radial * ripple * 0.62;
          }

          if (intensity < 0.05) continue;

          let drawX = x;
          let drawY = y;
          let dotR = 0.6 + intensity * 1.15;

          // Subtle magnetic pull & highlight toward cursor
          if (hoverMix > 0.01) {
            const md = Math.hypot(x - mx, y - my);
            if (md < magnetR) {
              const pull = (1 - md / magnetR) ** 2 * hoverMix;
              drawX += ((mx - x) / (md + 1)) * pull * 3.6;
              drawY += ((my - y) / (md + 1)) * pull * 3.6;
              dotR *= 1 + pull * 0.24;
              intensity = Math.min(1, intensity + pull * 0.16);
            }
          }

          const alpha = Math.min(isLight ? 0.88 : 0.96, intensity);
          const g = Math.round(84 + intensity * 46);
          ctx.fillStyle = isLight
            ? fillSquare || intensity > 0.35
              ? `rgba(234, 88, 12, ${alpha.toFixed(3)})`
              : `rgba(113, 113, 122, ${(alpha * 0.7).toFixed(3)})`
            : `rgba(249, ${g}, 22, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = () => {
      const ease = 0.11;
      current.x += (target.x - current.x) * ease;
      current.y += (target.y - current.y) * ease;
      const hoverMix = Math.min(1, Math.hypot(current.x, current.y) * 1.2);
      render(current.x, current.y, hoverMix);

      const settled =
        Math.abs(target.x - current.x) < 0.002 &&
        Math.abs(target.y - current.y) < 0.002;
      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        current.x = target.x;
        current.y = target.y;
        render(current.x, current.y, Math.min(1, Math.hypot(current.x, current.y) * 1.2));
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId == null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === "touch") return;
      const host = canvas.parentElement?.parentElement || canvas.parentElement;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      target.x = Math.max(-1, Math.min(1, nx));
      target.y = Math.max(-1, Math.min(1, ny));
      target.hovering = true;
      scheduleTick();
    };

    const handlePointerLeave = () => {
      target.x = 0;
      target.y = 0;
      target.hovering = false;
      scheduleTick();
    };

    render(0, 0, 0);
    const parent = canvas.parentElement;
    const pointerHost = parent?.parentElement || parent;
    const handleResize = () => render(current.x, current.y, Math.min(1, Math.hypot(current.x, current.y) * 1.2));
    const observer = new ResizeObserver(handleResize);
    if (parent) {
      observer.observe(parent);
    }
    if (pointerHost && canInteract) {
      pointerHost.addEventListener("pointermove", handlePointerMove, { passive: true });
      pointerHost.addEventListener("pointerleave", handlePointerLeave);
    }

    return () => {
      observer.disconnect();
      if (pointerHost && canInteract) {
        pointerHost.removeEventListener("pointermove", handlePointerMove);
        pointerHost.removeEventListener("pointerleave", handlePointerLeave);
      }
      if (rafId != null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [variant, interactive, fillSquare, resolvedTheme]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 -z-10 overflow-hidden opacity-30 dark:opacity-100 transition-opacity duration-500 motion-reduce:transition-none ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

export default DotMatrixBackdrop;
