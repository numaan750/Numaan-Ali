"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/animations";

/**
 * Tracks how far `targetRef` has travelled through the viewport (0 → 1)
 * without re-rendering. Read `progressRef.current`, or pass `onUpdate`.
 */
export function useScrollProgress(targetRef, { start = "top bottom", end = "bottom top", onUpdate } = {}) {
  const progressRef = useRef(0);
  const callbackRef = useRef(onUpdate);

  useEffect(() => {
    callbackRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return undefined;
    const trigger = ScrollTrigger.create({
      trigger: target,
      start,
      end,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        callbackRef.current?.(self.progress);
      },
    });
    return () => trigger.kill();
  }, [targetRef, start, end]);

  return progressRef;
}
