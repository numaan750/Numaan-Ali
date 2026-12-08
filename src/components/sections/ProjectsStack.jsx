"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useAnimation } from "@/components/providers/AnimationProvider";

/**
 * Cards stick and stack like a deck on every screen size. Each one recedes
 * (scale, tilt, dim) as the next slides over it. Native scrolling throughout.
 */
export default function ProjectsStack({ children }) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimation();

  useGSAP(
    () => {
      if (reducedMotion) return undefined;
      const cards = gsap.utils.toArray("[data-project-card]", ref.current);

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
            scrub: 0.45,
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
    },
    { scope: ref, dependencies: [reducedMotion] },
  );

  return (
    <div ref={ref} className="flex flex-col gap-6 lg:gap-[12vh]">
      {children}
    </div>
  );
}
