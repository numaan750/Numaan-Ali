"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useAnimation } from "@/components/providers/AnimationProvider";

/**
 * Fades and lifts its children (or `selector` matches) into place the first
 * time they enter the viewport. Content is visible without JavaScript.
 */
export default function ScrollReveal({
  as: Tag = "div",
  children,
  className,
  selector = ":scope > *",
  y = motionConfig.reveal.distance,
  stagger = motionConfig.stagger.base,
  start = motionConfig.reveal.start,
  delay = 0,
  ...rest
}) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimation();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const targets = ref.current.querySelectorAll(selector);
      if (targets.length === 0) return;
      gsap.fromTo(
        targets,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          delay,
          duration: motionConfig.duration.slow,
          ease: motionConfig.ease.out,
          stagger,
          clearProps: "transform",
          scrollTrigger: { trigger: ref.current, start, once: true },
        },
      );
    },
    { scope: ref, dependencies: [reducedMotion] },
  );

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
