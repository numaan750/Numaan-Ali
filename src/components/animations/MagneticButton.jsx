"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useAnimation } from "@/components/providers/AnimationProvider";
import { cn } from "@/lib/utils";

/**
 * Pulls its child toward the pointer (and the label a little further) on
 * precise pointers. Inert on touch devices and for reduced motion.
 */
export default function MagneticButton({
  children,
  className,
  strength = motionConfig.magnetic.strength,
  labelStrength = motionConfig.magnetic.labelStrength,
  ...rest
}) {
  const ref = useRef(null);
  const { reducedMotion, pointerFine } = useAnimation();

  useEffect(() => {
    const zone = ref.current;
    if (!zone || reducedMotion || !pointerFine) return undefined;
    const target = zone.firstElementChild;
    if (!target) return undefined;
    const label = target.querySelector("[data-magnetic-label]");

    const ease = "elastic.out(1, 0.45)";
    const moveX = gsap.quickTo(target, "x", { duration: 0.9, ease });
    const moveY = gsap.quickTo(target, "y", { duration: 0.9, ease });
    const labelX = label ? gsap.quickTo(label, "x", { duration: 0.9, ease }) : null;
    const labelY = label ? gsap.quickTo(label, "y", { duration: 0.9, ease }) : null;

    const onMove = (event) => {
      const rect = zone.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      moveX(dx * strength);
      moveY(dy * strength);
      labelX?.(dx * labelStrength);
      labelY?.(dy * labelStrength);
    };
    const onLeave = () => {
      moveX(0);
      moveY(0);
      labelX?.(0);
      labelY?.(0);
    };

    zone.addEventListener("pointermove", onMove);
    zone.addEventListener("pointerleave", onLeave);
    return () => {
      zone.removeEventListener("pointermove", onMove);
      zone.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf([target, label].filter(Boolean));
      gsap.set([target, label].filter(Boolean), { clearProps: "transform" });
    };
  }, [reducedMotion, pointerFine, strength, labelStrength]);

  return (
    <div ref={ref} className={cn("-m-3 inline-flex p-3", className)} {...rest}>
      {children}
    </div>
  );
}
