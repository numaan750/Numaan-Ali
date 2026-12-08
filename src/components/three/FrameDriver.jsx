"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "@/lib/animations";
import { sceneSignals, setExperienceState, setStep } from "@/lib/experience-store";

/**
 * Renders the scene from GSAP's ticker, right after Lenis updates the scroll
 * position, so WebGL objects anchored to HTML never lag a frame behind.
 * Rendering pauses while the tab is hidden or an overlay covers the page.
 */
export function FrameDriver() {
  const advance = useThree((state) => state.advance);

  useEffect(() => {
    const tick = (time) => {
      if (document.hidden || sceneSignals.paused) return;
      advance(time);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [advance]);

  return null;
}

/** Marks the scene ready after the first frames rendered (shaders compiled). */
export function ReadySignal() {
  const frames = useRef(0);

  useFrame(() => {
    frames.current += 1;
    if (frames.current === 2) {
      document.documentElement.classList.add("webgl-on");
      setStep("scene", "done");
      setExperienceState({ webgl: "ready" });
    }
  });

  return null;
}

/** Falls back to the CSS visuals if the browser drops the WebGL context. */
export function ContextGuard({ onLost }) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener("webglcontextlost", handleLost);
    return () => canvas.removeEventListener("webglcontextlost", handleLost);
  }, [gl, onLost]);

  return null;
}
