"use client";

import { useMediaQuery } from "@/hooks/useMediaQuery";

/** True when the visitor asked the OS to minimise motion. */
export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
