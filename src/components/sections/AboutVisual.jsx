"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import GeoMark from "@/components/ui/GeoMark";
import { gsap, useGSAP } from "@/lib/animations";
import { useAnimation } from "@/components/providers/AnimationProvider";

/**
 * Layered portrait: back grid plate, accent frame, glass-framed photo and
 * floating fragments at different depths. The stack tilts toward the pointer;
 * the photo reveals through a mask as it scrolls in.
 */
export default function AboutVisual({ image, alt, caption, initials }) {
  const ref = useRef(null);
  const { reducedMotion, pointerFine } = useAnimation();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const q = gsap.utils.selector(ref);
      const trigger = { trigger: ref.current, start: "top 82%", once: true };
      gsap.fromTo(
        q(".about-frame"),
        { clipPath: "inset(100% 0% 0% 0% round 2.25rem)" },
        { clipPath: "inset(0% 0% 0% 0% round 2.25rem)", duration: 1.6, ease: "expo.inOut", scrollTrigger: trigger },
      );
      gsap.fromTo(q("[data-portrait]"), { scale: 1.25 }, { scale: 1, duration: 2.2, ease: "expo.out", scrollTrigger: trigger });
      gsap.fromTo(
        q(".about-layer, .about-fragment"),
        { opacity: 0 },
        { opacity: 1, duration: 1.4, stagger: 0.1, ease: "power2.out", scrollTrigger: trigger },
      );
      gsap.fromTo(
        q("[data-about-parallax]"),
        { y: 50 },
        {
          y: -50,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: ref, dependencies: [reducedMotion] },
  );

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion || !pointerFine) return undefined;
    let frame = 0;
    const onMove = (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const x = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 1.2)));
        const y = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height * 1.2)));
        element.style.setProperty("--px", x.toFixed(3));
        element.style.setProperty("--py", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reducedMotion, pointerFine]);

  return (
    <figure ref={ref} className="about-visual mx-auto w-full max-w-md lg:max-w-none">
      <div data-about-parallax className="relative">
        <div className="about-stack">
          <span className="about-layer about-layer-back" aria-hidden="true" />
          <span className="about-layer about-layer-mid" aria-hidden="true" />
          <div className="about-frame">
            {image ? (
              <Image
                data-portrait
                src={image}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 34vw, (min-width: 640px) 28rem, 90vw"
                className="object-cover"
              />
            ) : (
              <div data-portrait className="absolute inset-0 grid place-items-center bg-bg-2">
                <span className="font-display text-[clamp(5rem,14vw,9rem)] font-semibold tracking-tighter text-accent">
                  {initials}
                </span>
                <span className="sr-only">{alt}</span>
              </div>
            )}
          </div>
          <span className="about-fragment about-fragment-a" aria-hidden="true" />
          <span className="about-fragment about-fragment-b" aria-hidden="true" />
          <span className="about-fragment about-fragment-c" aria-hidden="true" />
          <span className="corner-marks" aria-hidden="true" />
        </div>
      </div>
      <figcaption className="mt-8 flex items-center justify-between gap-4">
        <span className="type-mono text-fg-3">{caption}</span>
        <span className="h-11.5 w-11.5 [&_.geo]:[--geo-scale:0.23]" aria-hidden="true">
          <GeoMark />
        </span>
      </figcaption>
    </figure>
  );
}
