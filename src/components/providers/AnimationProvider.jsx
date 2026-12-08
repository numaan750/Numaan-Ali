"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import { gsap, ScrollTrigger } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { sceneSignals } from "@/lib/experience-store";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { usePointerFine } from "@/hooks/useMediaQuery";

const AnimationContext = createContext({ reducedMotion: false, pointerFine: false });

/**
 * Global animation setup: GSAP defaults, ScrollTrigger refreshes once fonts
 * and images settle, and one shared pointer listener that feeds the 3D scene
 * and the interactive-lighting CSS variables on [data-spotlight] elements.
 */
export function AnimationProvider({ children }) {
  const reducedMotion = useReducedMotion();
  const pointerFine = usePointerFine();

  useEffect(() => {
    gsap.defaults({ ease: motionConfig.ease.out, duration: motionConfig.duration.base });
    ScrollTrigger.config({ ignoreMobileResize: true });

    let cancelled = false;
    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      cancelled = true;
      window.removeEventListener("load", refresh);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("reduced-motion", reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    const onMove = (event) => {
      sceneSignals.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      sceneSignals.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
      if (!pointerFine || event.pointerType !== "mouse") return;
      const card = event.target instanceof Element ? event.target.closest("[data-spotlight]") : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`);
      card.style.setProperty("--my", `${(y * 100).toFixed(2)}%`);
      card.style.setProperty("--tilt-x", (x - 0.5).toFixed(3));
      card.style.setProperty("--tilt-y", (y - 0.5).toFixed(3));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointerFine]);

  const value = useMemo(() => ({ reducedMotion, pointerFine }), [reducedMotion, pointerFine]);
  return <AnimationContext.Provider value={value}>{children}</AnimationContext.Provider>;
}

export function useAnimation() {
  return useContext(AnimationContext);
}
