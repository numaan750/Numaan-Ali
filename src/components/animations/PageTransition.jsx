"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations";
import { useAnimation } from "@/components/providers/AnimationProvider";

let hasMountedOnce = false;

/**
 * Soft fade between routes (used by app/template.jsx). Skipped on the very
 * first load so it never competes with the intro or delays content.
 * Only opacity is animated: transforms would break fixed descendants.
 */
export default function PageTransition({ children }) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimation();

  useGSAP(
    () => {
      const firstLoad = !hasMountedOnce;
      hasMountedOnce = true;
      if (firstLoad || reducedMotion) return;
      gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.out", clearProps: "opacity" });
    },
    { scope: ref },
  );

  return <div ref={ref}>{children}</div>;
}
