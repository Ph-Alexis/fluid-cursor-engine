import { useEffect, useMemo, useRef } from "react";

import { createFluidEngine } from "./fluidEngine";
import "./FluidCursor.css";

function FluidCursor({
  className = "",
  disabled = false,
  disabledOnTouch = true,
  respectReducedMotion = true,
  opacity = 1,
  zIndex = 0,
  ...options
}) {
  const canvasRef = useRef(null);

  const stableOptions = useMemo(
    () => options,
    [
      options.simResolution,
      options.dyeResolution,
      options.densityDissipation,
      options.velocityDissipation,
      options.pressure,
      options.pressureIterations,
      options.curl,
      options.splatRadius,
      options.splatForce,
      options.shading,
      options.transparent,
      options.colorUpdateSpeed,
      options.dprCap,
      options.hover,
      options.idleSplat,
      options.idleSplatInterval,
      JSON.stringify(options.backgroundColor),
      JSON.stringify(options.palette),
    ],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;

    if (!canvas || !parent || disabled) {
      return undefined;
    }

    const hasFinePointer = window.matchMedia(
      "(any-hover: hover) and (any-pointer: fine)",
    ).matches;

    const touchOnly = !hasFinePointer;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (
      (disabledOnTouch && touchOnly) ||
      (respectReducedMotion && reducedMotion)
    ) {
      return undefined;
    }

    let engine = null;
    let resizeObserver = null;
    let firstFrameId = null;
    let secondFrameId = null;
    let resizeTimeoutId = null;
    let isCancelled = false;

    const initialize = () => {
      if (isCancelled) return;

      const rect = parent.getBoundingClientRect();

      if (rect.width <= 0 || rect.height <= 0) {
        firstFrameId = requestAnimationFrame(initialize);
        return;
      }

      engine = createFluidEngine(canvas, stableOptions);

      engine.resize?.();

      resizeObserver = new ResizeObserver(() => {
        engine?.resize?.();
      });

      resizeObserver.observe(parent);

      window.addEventListener("resize", handleResize);

      resizeTimeoutId = window.setTimeout(() => {
        engine?.resize?.();
      }, 150);
    };

    const handleResize = () => {
      engine?.resize?.();
    };

    firstFrameId = requestAnimationFrame(() => {
      secondFrameId = requestAnimationFrame(initialize);
    });

    return () => {
      isCancelled = true;

      if (firstFrameId) {
        cancelAnimationFrame(firstFrameId);
      }

      if (secondFrameId) {
        cancelAnimationFrame(secondFrameId);
      }

      if (resizeTimeoutId) {
        clearTimeout(resizeTimeoutId);
      }

      resizeObserver?.disconnect();

      window.removeEventListener("resize", handleResize);

      engine?.destroy();
    };
  }, [disabled, disabledOnTouch, respectReducedMotion, stableOptions]);

  return (
    <canvas
      ref={canvasRef}
      className={["fluid-cursor", className].filter(Boolean).join(" ")}
      style={{ opacity, zIndex }}
      aria-hidden="true"
    />
  );
}

export default FluidCursor;
