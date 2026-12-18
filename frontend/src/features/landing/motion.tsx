"use client";
import { LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef } from "react";
// Static HTML and CSS render the hero. Defer layout animation code until
// a visitor approaches the first interactive preview, including hash jumps.
async function load(pending: { current: IntersectionObserver | null }) {
  const previews = document.querySelectorAll("#discover, #modes, #learn");
  if (previews.length && "IntersectionObserver" in window) {
    await new Promise<void>((resolve) => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            resolve();
          }
        },
        { rootMargin: "400px" },
      );
      pending.current?.disconnect();
      pending.current = observer;
      previews.forEach((preview) => observer.observe(preview));
    });
  }
  return (await import("./motion-features")).default;
}
const transition = { duration: 0.28, ease: [0.22, 0.68, 0.25, 1] as const };
export function Motion({ children }: { children: React.ReactNode }) {
  const pending = useRef<IntersectionObserver | null>(null);
  useEffect(
    () => () => {
      pending.current?.disconnect();
      pending.current = null;
    },
    [],
  );
  useEffect(() => {
    const hero = document.querySelector(".hero");
    if (!hero || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) hero.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(hero);
    return () => {
      observer.disconnect();
      hero.removeAttribute("data-offscreen");
    };
  }, []);
  return (
    <LazyMotion features={() => load(pending)} strict>
      <MotionConfig transition={transition} reducedMotion="user">
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
export function Slide({ children }: { children: React.ReactNode }) {
  return (
    <m.div className="stack" initial={{ y: 8 }} animate={{ y: 0 }}>
      {children}
    </m.div>
  );
}
export function Indicator({ id }: { id: string }) {
  return (
    <m.span
      layoutId={id}
      className="absolute inset-x-1 bottom-0 h-0.5 bg-primary"
    />
  );
}
