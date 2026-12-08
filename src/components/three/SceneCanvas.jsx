"use client";

import { useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { sceneConfig } from "@/config/scene";
import { setExperienceState, setStep } from "@/lib/experience-store";
import { readPalette } from "@/components/three/scene-state";
import LayoutTracker from "@/components/three/LayoutTracker";
import { ContextGuard, FrameDriver, ReadySignal } from "@/components/three/FrameDriver";
import SceneEnvironment from "@/components/three/Environment";
import SceneLights from "@/components/three/SceneLights";
import CameraRig from "@/components/three/CameraRig";
import Dust from "@/components/three/Dust";
import HeroScene from "@/components/three/HeroScene";
import ProjectsScene from "@/components/three/ProjectsScene";
import ProcessScene from "@/components/three/ProcessScene";

const TIER_ORDER = ["low", "medium", "high"];

/**
 * One shared, fixed, full-viewport WebGL canvas for the whole home page.
 * Each composition anchors itself to HTML placeholders, so the layout stays
 * responsive CSS while the 3D story flows continuously between sections.
 */
export default function SceneCanvas({ initialTier, adaptive = true, reducedMotion, onFailure }) {
  const [palette] = useState(readPalette);
  const [eventSource] = useState(() => document.body);
  const [tier, setTier] = useState(initialTier);
  const settings = sceneConfig.tiers[tier];
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, settings.dpr[1]));

  useEffect(() => {
    setStep("engine", "done");
  }, []);

  useEffect(() => {
    setExperienceState({ tier });
  }, [tier]);

  /* Adaptive quality: shed pixel ratio first, then step down a tier. */
  const lowerQuality = useCallback(() => {
    const floor = sceneConfig.tiers[tier].dpr[0];
    if (dpr - 0.25 >= floor) {
      setDpr(Number((dpr - 0.25).toFixed(2)));
      return;
    }
    const index = TIER_ORDER.indexOf(tier);
    if (index > 0) {
      const next = TIER_ORDER[index - 1];
      setTier(next);
      setDpr(Math.min(dpr, sceneConfig.tiers[next].dpr[1]));
    }
  }, [dpr, tier]);

  const raiseQuality = useCallback(() => {
    const ceiling = Math.min(sceneConfig.tiers[tier].dpr[1], window.devicePixelRatio || 1);
    if (dpr < ceiling) setDpr(Math.min(ceiling, Number((dpr + 0.25).toFixed(2))));
  }, [dpr, tier]);

  return (
    <Canvas
      frameloop="never"
      dpr={dpr}
      gl={{ antialias: settings.antialias, alpha: true, powerPreference: "high-performance", stencil: false }}
      camera={{
        fov: sceneConfig.camera.fov,
        near: sceneConfig.camera.near,
        far: sceneConfig.camera.far,
        position: [0, 0, sceneConfig.camera.z],
      }}
      eventSource={eventSource}
      eventPrefix="client"
      resize={{ scroll: false, debounce: { scroll: 0, resize: 120 } }}
    >
      <FrameDriver />
      <ContextGuard onLost={onFailure} />
      {adaptive ? (
        <PerformanceMonitor flipflops={3} onDecline={lowerQuality} onIncline={raiseQuality} onFallback={() => setTier("low")} />
      ) : null}
      <LayoutTracker />
      <SceneEnvironment palette={palette} />
      <SceneLights palette={palette} />
      <CameraRig reducedMotion={reducedMotion} />
      <Dust count={settings.dust} palette={palette} reducedMotion={reducedMotion} />
      <HeroScene palette={palette} settings={settings} reducedMotion={reducedMotion} />
      {settings.panes > 0 ? <ProjectsScene count={settings.panes} palette={palette} reducedMotion={reducedMotion} /> : null}
      {settings.pathway ? <ProcessScene palette={palette} reducedMotion={reducedMotion} /> : null}
      <ReadySignal />
    </Canvas>
  );
}
