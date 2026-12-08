"use client";

import { Component, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { detectQualityTier, getForcedTier, isWebGLAvailable } from "@/config/scene";
import { getExperienceState, setExperienceState, setStep, useExperience } from "@/lib/experience-store";
import { useAnimation } from "@/components/providers/AnimationProvider";

const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), { ssr: false });

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    if (process.env.NODE_ENV !== "production") console.warn("[scene] WebGL scene disabled:", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function markUnavailable(status) {
  document.documentElement.classList.remove("webgl-on");
  setExperienceState({ webgl: status });
  const { steps } = getExperienceState();
  if (steps.engine === "pending") setStep("engine", "skipped");
  if (steps.scene === "pending") setStep("scene", "skipped");
}

/**
 * Client entry for the WebGL layer: checks support, picks a quality tier and
 * lazy-loads the scene. Without WebGL (or after an error) the CSS fallbacks
 * inside each anchor stay visible and every piece of content still works.
 */
export default function SceneRoot() {
  const { reducedMotion } = useAnimation();
  const webgl = useExperience((state) => state.webgl);
  const tier = useExperience((state) => state.tier);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      markUnavailable("unsupported");
      return undefined;
    }
    setExperienceState({ webgl: "loading", tier: getExperienceState().tier ?? detectQualityTier() });
    return () => {
      document.documentElement.classList.remove("webgl-on");
      setExperienceState({ webgl: "idle" });
    };
  }, []);

  const handleFailure = useCallback(() => markUnavailable("failed"), []);

  if ((webgl !== "loading" && webgl !== "ready") || !tier) return null;

  return (
    <div className="scene-layer" aria-hidden="true">
      <SceneErrorBoundary onError={handleFailure}>
        <SceneCanvas
          initialTier={tier}
          adaptive={!getForcedTier()}
          reducedMotion={reducedMotion}
          onFailure={handleFailure}
        />
      </SceneErrorBoundary>
    </div>
  );
}
