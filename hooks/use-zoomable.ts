"use client";
import { useEffect, useState } from "react";

/**
 * True when the scroll-zoom intros should run: room for them, and motion
 * allowed. Must match the `zoomable` variant in app/globals.css, which lays
 * the same sections out before hydration. In rem, so a larger browser text
 * size falls back to the static layout too.
 */
const ZOOMABLE = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

export function useZoomable() {
  const [zoomable, setZoomable] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(ZOOMABLE);
    const sync = () => setZoomable(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return zoomable;
}
