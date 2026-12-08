"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations";
import { useAnimation } from "@/components/providers/AnimationProvider";

/** Counts from 0 to a real, configured value when it scrolls into view. */
export default function CountUp({ value, suffix = "", className }) {
  const ref = useRef(null);
  const { reducedMotion } = useAnimation();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const node = ref.current.querySelector("[data-count]");
      const counter = { current: 0 };
      gsap.to(counter, {
        current: value,
        duration: 1.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
        onStart: () => {
          node.textContent = "0";
        },
        onUpdate: () => {
          node.textContent = Math.round(counter.current).toLocaleString();
        },
      });
    },
    { scope: ref, dependencies: [value, reducedMotion] },
  );

  return (
    <span ref={ref} className={className}>
      <span data-count>{value.toLocaleString()}</span>
      {suffix}
    </span>
  );
}
