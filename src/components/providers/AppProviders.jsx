"use client";

import { AnimationProvider } from "@/components/providers/AnimationProvider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import CustomCursor from "@/components/animations/CustomCursor";

/** Client-side providers shared by every route. */
export default function AppProviders({ children, cursorLabel }) {
  return (
    <AnimationProvider>
      <SmoothScrollProvider>
        {children}
        <CustomCursor defaultLabel={cursorLabel} />
      </SmoothScrollProvider>
    </AnimationProvider>
  );
}
