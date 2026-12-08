"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useAnimation } from "@/components/providers/AnimationProvider";

/**
 * Timeline choreography: the rail draws with scroll, each card tilts into
 * focus as it enters, and the node of the card crossing the reading line
 * lights up. Works in both scroll directions.
 */
export default function TimelineMotion({ children, className }) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimation();

  useGSAP(
    () => {
      const root = ref.current;
      const items = gsap.utils.toArray("[data-timeline-item]", root);
      const progress = root.querySelector(".timeline-progress");

      items.forEach((item) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 62%",
          end: "bottom 62%",
          toggleClass: { targets: item, className: "is-active" },
        });
      });

      if (reducedMotion) {
        gsap.set(progress, { scaleY: 1 });
        return;
      }

      gsap.fromTo(
        progress,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: root, start: "top 62%", end: "bottom 62%", scrub: true } },
      );

      items.forEach((item) => {
        const card = item.querySelector(".timeline-card");
        gsap.fromTo(
          card,
          { rotateX: 14, rotateY: -6, y: 60, opacity: 0, transformPerspective: 1200 },
          {
            rotateX: 0,
            rotateY: 0,
            y: 0,
            opacity: 1,
            duration: motionConfig.duration.slower,
            ease: motionConfig.ease.out,
            clearProps: "transform",
            scrollTrigger: { trigger: item, start: "top 88%", once: true },
          },
        );
      });
    },
    { scope: ref, dependencies: [reducedMotion] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
