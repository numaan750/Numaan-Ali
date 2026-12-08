"use client";

import { useRef } from "react";
import AccentText from "@/components/ui/AccentText";
import { gsap, useGSAP } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useAnimation } from "@/components/providers/AnimationProvider";

/**
 * Masked, line-by-line heading reveal. Each entry in `lines` is one line;
 * *asterisks* mark accent words. The full text stays in the DOM for screen
 * readers and search engines.
 */
export default function TextReveal({ as: Tag = "h2", lines, className, id, start = "top 88%" }) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimation();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const inners = ref.current.querySelectorAll(".line-inner");
      gsap.fromTo(
        inners,
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: motionConfig.duration.slow,
          ease: motionConfig.ease.out,
          stagger: motionConfig.stagger.base,
          scrollTrigger: { trigger: ref.current, start, once: true },
        },
      );
    },
    { scope: ref, dependencies: [reducedMotion] },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      {lines.map((line, index) => (
        <span key={index} className="line-mask">
          <span className="line-inner">
            <AccentText text={line} />
            {index < lines.length - 1 ? " " : null}
          </span>
        </span>
      ))}
    </Tag>
  );
}
