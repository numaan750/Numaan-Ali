"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { sceneConfig } from "@/config/scene";
import { useExperience } from "@/lib/experience-store";
import { useAnimation } from "@/components/providers/AnimationProvider";

/**
 * S-curves between milestones: the path leaves each node vertically and
 * crosses over in the gap between rows, so it never cuts through the copy.
 */
function toPath(points) {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const from = points[i];
    const to = points[i + 1];
    const half = (to.y - from.y) / 2;
    d += ` C ${from.x} ${from.y + half}, ${to.x} ${to.y - half}, ${to.x} ${to.y}`;
  }
  return d;
}

/**
 * Process choreography: each milestone activates as it reaches the reading
 * line and its content reveals. When the WebGL pathway isn't running (low
 * tier, no WebGL, reduced capability) an SVG path is drawn instead.
 */
export default function ProcessMotion({ children, className }) {
  const ref = useRef(null);
  const pathRef = useRef(null);
  const [path, setPath] = useState({ d: "", width: 0, height: 0 });
  const { reducedMotion } = useAnimation();
  const webgl = useExperience((state) => state.webgl);
  const tier = useExperience((state) => state.tier);
  const pathwayIn3D = webgl === "ready" && Boolean(tier && sceneConfig.tiers[tier]?.pathway);

  /* Milestone activation + content reveals */
  useGSAP(
    () => {
      const steps = gsap.utils.toArray("[data-process-step]", ref.current);
      steps.forEach((step) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 55%",
          end: "bottom top",
          toggleClass: { targets: step, className: "is-active" },
        });
        if (reducedMotion) return;
        gsap.fromTo(
          step.querySelectorAll("[data-process-content] > *"),
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: motionConfig.duration.slow,
            ease: motionConfig.ease.out,
            stagger: 0.07,
            clearProps: "transform",
            scrollTrigger: { trigger: step, start: "top 78%", once: true },
          },
        );
      });
    },
    { scope: ref, dependencies: [reducedMotion] },
  );

  /* Fallback path geometry, measured from the milestone nodes */
  useEffect(() => {
    const root = ref.current;
    if (!root || pathwayIn3D) return undefined;
    const observer = new ResizeObserver(() => {
      const box = root.getBoundingClientRect();
      const points = Array.from(root.querySelectorAll("[data-scene-anchor^='process-']")).map((node) => {
        const rect = node.getBoundingClientRect();
        return { x: rect.left + rect.width / 2 - box.left, y: rect.top + rect.height / 2 - box.top };
      });
      setPath({ d: toPath(points), width: box.width, height: box.height });
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [pathwayIn3D]);

  /* Draw the fallback path with scroll */
  useEffect(() => {
    const element = pathRef.current;
    if (!element || !path.d || pathwayIn3D) return undefined;
    const length = element.getTotalLength();
    element.style.strokeDasharray = `${length}`;
    if (reducedMotion) {
      element.style.strokeDashoffset = "0";
      return undefined;
    }
    const tween = gsap.fromTo(
      element,
      { strokeDashoffset: length },
      {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top 55%", end: "bottom 55%", scrub: true },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [path, pathwayIn3D, reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {!pathwayIn3D && path.d ? (
        <svg className="process-path-svg" viewBox={`0 0 ${path.width} ${path.height}`} aria-hidden="true">
          <defs>
            <linearGradient id="process-path-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-2)" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
          </defs>
          <path d={path.d} fill="none" stroke="var(--line-2)" strokeWidth="1" />
          <path ref={pathRef} d={path.d} fill="none" stroke="url(#process-path-gradient)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : null}
      {children}
    </div>
  );
}
