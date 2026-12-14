"use client";

import { useZoomable } from "@/hooks/use-zoomable";
import { useEffect, useRef, useState } from "react";
import { SeoLaptopMockup } from "./SeoLaptopMockup";
import { Laptop } from "./laptop";

// ── Helpers (same pattern as ParallaxItCard) ──────────────────────────────
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Stop = { at: number; v: number };

function interp(p: number, stops: Stop[]): number {
  if (p <= stops[0].at) return stops[0].v;
  if (p >= stops[stops.length - 1].at) return stops[stops.length - 1].v;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (p >= a.at && p <= b.at) {
      const t = (p - a.at) / (b.at - a.at);
      return a.v + (b.v - a.v) * easeInOutCubic(t);
    }
  }
  return stops[stops.length - 1].v;
}

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Same zoom curve as the IT card.
const SCALE_STOPS: Stop[] = [
  { at: 0.0, v: 1.0 },
  { at: 1.0, v: 1.45 },
];
// Title yields the frame to the laptop as it zooms in.
const TITLE_OPACITY: Stop[] = [
  { at: 0.0, v: 1.0 },
  { at: 1.0, v: 0.32 },
];

const CX_STOPS: Stop[] = [
  { at: 0.0, v: 0.72 },
  { at: 0.5, v: 0.5 },
  { at: 1.0, v: 0.5 },
];
const CY_STOPS: Stop[] = [
  { at: 0.0, v: 0.36 },
  { at: 0.5, v: 0.56 },
  { at: 1.0, v: 0.56 },
];

// Fixed laptop dimensions at scale=1.
// Height derived from the laptop's natural aspect ratio (330/195 ≈ 1.692)
// so the bezel reads as a real laptop.
const LAPTOP_W = 480;
// The base bar sticks out 5% on each side of the lid.
const BASE_OVERHANG = 1.1;
// u-gutter on both sides of the static layout.
const GUTTERS = 40;

type Props = {
  /** Scroll runway in vh. Longer = slower zoom. @default 250 */
  scrollLengthVh?: number;
};

export function ParallaxZoomHero({ scrollLengthVh = 250 }: Props) {
  const wrapRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  // Same rule as the IT card: the zoom runs on wide, motion-allowed screens and
  // the laptop sits still under the title everywhere else.
  const zoom = useZoomable();

  useEffect(() => {
    if (!zoom) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const scrolled = -rect.top;
      setProgress(clamp(scrolled / Math.max(1, total)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    tick();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [zoom]);

  const scale = interp(progress, SCALE_STOPS);
  const cxPct = interp(progress, CX_STOPS) * 100;
  const cyPct = interp(progress, CY_STOPS) * 100;

  const [vw, setVw] = useState(LAPTOP_W + 48);
  useEffect(() => {
    const update = () => setVw(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Size the lid so the full laptop, base overhang included, fits the column.
  const w = Math.min(LAPTOP_W, Math.floor((vw - GUTTERS) / BASE_OVERHANG));
  const h = Math.round(w * (195 / 330));

  return (
    <section
      ref={wrapRef}
      aria-label="Digital marketing intro"
      className="rule-b relative bg-background zoomable:h-(--runway)"
      style={{ "--runway": `${scrollLengthVh}vh` } as React.CSSProperties}
    >
      <div className="u-gutter w-full overflow-hidden pt-8 pb-16 zoomable:sticky zoomable:top-0 zoomable:h-screen zoomable:pt-11">
        <h1
          className="t-display-l text-text"
          style={{ opacity: zoom ? interp(progress, TITLE_OPACITY) : 1 }}
        >
          Digital <br />
          <span className="text-accent">Marketing</span>
        </h1>

        {/* Text alternative for the decorative SERP animation below */}
        <p className="sr-only">
          Decorative animation: a Google search for freelance digital marketer in Jordan, scrolling
          past sponsored agency ads to this website ranking as the first organic result.
        </p>

        <div
          className="relative mx-auto mt-10 zoomable:absolute zoomable:top-(--cy) zoomable:left-(--cx) zoomable:z-10 zoomable:m-0 zoomable:[transform:translate(-50%,-50%)_scale(var(--zoom))]"
          style={
            {
              width: w,
              height: h,
              "--cx": `${cxPct}%`,
              "--cy": `${cyPct}%`,
              "--zoom": scale,
            } as React.CSSProperties
          }
        >
          <Laptop width={w} height={h} baseVisible={true}>
            <SeoLaptopMockup active={!zoom || progress >= 0.6} />
          </Laptop>
        </div>
      </div>
    </section>
  );
}
