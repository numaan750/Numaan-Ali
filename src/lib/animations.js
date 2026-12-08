import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motionConfig } from "@/config/motion";

/* GSAP is registered once for every client component that imports this module. */
gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

/** Shared reveal preset for content entering the viewport. */
export function revealFrom(distance = motionConfig.reveal.distance) {
  return { y: distance, opacity: 0 };
}

export function revealTo(extra = {}) {
  return {
    y: 0,
    opacity: 1,
    duration: motionConfig.duration.slow,
    ease: motionConfig.ease.out,
    ...extra,
  };
}

/** Normalised (-1 → 1) pointer position relative to an element. */
export function pointerWithin(element, event) {
  const rect = element.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
    y: ((event.clientY - rect.top) / rect.height) * 2 - 1,
  };
}
