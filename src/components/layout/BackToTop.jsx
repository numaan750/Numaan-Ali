"use client";

import { ArrowUp } from "lucide-react";
import MagneticButton from "@/components/animations/MagneticButton";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

/** Smoothly returns to the top and hands focus back to the start of the page. */
export default function BackToTop({ label }) {
  const { scrollTo } = useSmoothScroll();

  const handleClick = () => {
    scrollTo(0, {
      onComplete: () => document.querySelector(".nav-brand")?.focus({ preventScroll: true }),
    });
  };

  return (
    <MagneticButton>
      <button type="button" className="btn btn-ghost btn-compact" onClick={handleClick}>
        <span className="btn-label" data-magnetic-label>
          {label}
        </span>
        <span className="btn-icon" aria-hidden="true">
          <ArrowUp strokeWidth={1.75} />
        </span>
      </button>
    </MagneticButton>
  );
}
