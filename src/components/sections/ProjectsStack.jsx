"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useAnimation } from "@/components/providers/AnimationProvider";

/**
 * Large screens: cards stick and stack like a deck — each one recedes
 * (scale, tilt, dim) as the next slides over it, so the current project is
 * always in focus. Smaller screens: a plain list with gentle reveals.
 * Native scrolling throughout; nothing is pinned or hijacked.
 */
export default function ProjectsStack({ children }) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimation();

  useGSAP(
    () => {
      if (reducedMotion) return undefined;
      const cards = gsap.utils.toArray("[data-project-card]", ref.current);
      const media = gsap.matchMedia();

      media.add("(min-width: 64rem) and (min-height: 43.75rem)", () => {
        cards.forEach((card, index) => {
          const next = cards[index + 1];
          if (!next) return;
          gsap.to(card.querySelector(".project-card-inner"), {
            scale: 0.9,
            opacity: 0.35,
            rotateX: 6,
            transformPerspective: 1400,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: "top 25%",
              scrub: true,
            },
          });
        });
        cards.forEach((card) => {
          gsap.fromTo(
            card.querySelectorAll(".project-tags .tag, h3, .project-card-inner p"),
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: motionConfig.duration.slow,
              ease: motionConfig.ease.out,
              stagger: 0.04,
              clearProps: "transform",
              scrollTrigger: { trigger: card, start: "top 70%", once: true },
            },
          );
        });
      });

      media.add("(max-width: 63.99rem), (max-height: 43.74rem)", () => {
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { y: 60, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: motionConfig.duration.slow,
              ease: motionConfig.ease.out,
              clearProps: "transform",
              scrollTrigger: { trigger: card, start: "top 90%", once: true },
            },
          );
        });
      });

      return () => media.revert();
    },
    { scope: ref, dependencies: [reducedMotion] },
  );

  return (
    <div ref={ref} className="flex flex-col gap-6 lg:gap-[12vh]">
      {children}
    </div>
  );
}
