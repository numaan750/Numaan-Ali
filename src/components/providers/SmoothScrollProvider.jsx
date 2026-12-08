"use client";

import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useAnimation } from "@/components/providers/AnimationProvider";

const SmoothScrollContext = createContext(null);

/**
 * Lenis smooth scrolling layered on native scroll (no hijacking), driven by
 * GSAP's ticker so ScrollTrigger, Lenis and the WebGL frame stay in sync.
 * Disabled entirely for reduced-motion visitors.
 */
export function SmoothScrollProvider({ children }) {
  const { reducedMotion } = useAnimation();
  const lenisRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !motionConfig.smoothScroll.enabled) return undefined;

    const lenis = new Lenis({
      duration: motionConfig.smoothScroll.duration,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: motionConfig.smoothScroll.wheelMultiplier,
      touchMultiplier: motionConfig.smoothScroll.touchMultiplier,
      autoRaf: false,
      anchors: false,
      allowNestedScroll: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick, false, true);
    gsap.ticker.lagSmoothing(0);

    if (document.documentElement.classList.contains("intro-active")) lenis.stop();

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const api = useMemo(
    () => ({
      scrollTo(target, { immediate = false, onComplete } = {}) {
        const lenis = lenisRef.current;
        const element = typeof target === "string" ? document.querySelector(target) : target;
        const toTop = target === 0 || target === "top";
        if (!toTop && !element) return;

        /* The nav clearance comes from CSS `scroll-margin-top` on [id] elements,
           which both Lenis and native scrolling honour. */
        if (lenis) {
          lenis.scrollTo(toTop ? 0 : element, { immediate, onComplete, force: true });
          return;
        }
        const behavior = immediate || reducedMotion ? "auto" : "smooth";
        if (toTop) window.scrollTo({ top: 0, behavior });
        else element.scrollIntoView({ behavior, block: "start" });
        onComplete?.();
      },
      stop() {
        lenisRef.current?.stop();
      },
      start() {
        lenisRef.current?.start();
      },
    }),
    [reducedMotion],
  );

  /* In-page anchors ("#about", or "/#about" while on the home page) scroll
     smoothly with the correct nav offset and move focus to the section. */
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!anchor || anchor.target === "_blank") return;

      const href = anchor.getAttribute("href");
      let hash = null;
      if (href.startsWith("#")) hash = href;
      else if (href.startsWith("/#") && window.location.pathname === "/") hash = href.slice(1);
      if (!hash || hash.length < 2) return;

      const section = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!section) return;

      event.preventDefault();
      /* Resume first (e.g. links inside the mobile menu, which stops Lenis):
         a later start() would otherwise reset and cancel this scroll. */
      api.start();
      api.scrollTo(section, {
        onComplete: () => {
          if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
          section.focus({ preventScroll: true });
        },
      });
      if (window.location.hash !== hash) window.history.replaceState(window.history.state, "", hash);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [api]);

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll() {
  const context = useContext(SmoothScrollContext);
  if (!context) throw new Error("useSmoothScroll must be used inside <SmoothScrollProvider>");
  return context;
}
