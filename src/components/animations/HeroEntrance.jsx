"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useExperience } from "@/lib/experience-store";

/**
 * Staggered entrance for above-the-fold content marked with data-hero="…":
 * eyebrow → lines → copy → cta → meta → scroll. On the home page it waits for
 * the intro to hand over; elsewhere it plays on mount. Elements are hidden
 * before paint by the boot script (html.js-anim), never without JavaScript.
 */
export default function HeroEntrance({ children, className, waitForIntro = true, ...rest }) {
  const ref = useRef(null);
  const playedRef = useRef(false);
  const introPhase = useExperience((state) => state.introPhase);
  const ready = !waitForIntro || introPhase === "reveal" || introPhase === "done";

  useGSAP(
    () => {
      if (!waitForIntro) {
        document.documentElement.classList.remove("js-anim");
        return;
      }
      if (!ready || playedRef.current) return;
      playedRef.current = true;
      const html = document.documentElement;
      if (!html.classList.contains("js-anim")) return;

      const q = gsap.utils.selector(ref);
      const quick = introPhase === "done" && waitForIntro;
      const d = quick ? 0.75 : 1;
      const timeline = gsap.timeline({
        defaults: { ease: motionConfig.ease.out },
        onComplete: () => html.classList.remove("js-anim"),
      });

      /* Stages are optional (e.g. no CTAs when no links are configured). */
      const stage = (name, from, to, position) => {
        const targets = q(`[data-hero="${name}"]`);
        if (targets.length) timeline.fromTo(targets, from, to, position);
      };

      stage("eyebrow", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 * d });
      stage("line", { yPercent: 112, opacity: 1 }, { yPercent: 0, duration: 1.35 * d, stagger: 0.11 * d }, `<${0.12 * d}`);
      stage("copy", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1 * d, stagger: 0.08 }, `<${0.5 * d}`);
      stage(
        "cta",
        { y: 26, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 1 * d, stagger: 0.09, clearProps: "transform" },
        `<${0.16 * d}`,
      );
      stage("meta", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 * d, stagger: 0.07 }, `<${0.3 * d}`);
      stage("scroll", { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 * d }, `<${0.3 * d}`);
    },
    { scope: ref, dependencies: [ready] },
  );

  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  );
}
