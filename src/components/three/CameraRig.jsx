"use client";

import { useFrame } from "@react-three/fiber";
import { sceneConfig } from "@/config/scene";
import { sceneSignals } from "@/lib/experience-store";
import { damp } from "@/components/three/scene-state";

/**
 * Subtle parallax camera: drifts with the pointer and always looks at the
 * origin, so depth layers shift at different speeds. Static for reduced motion.
 */
export default function CameraRig({ reducedMotion }) {
  useFrame((state, delta) => {
    const camera = state.camera;
    if (reducedMotion) {
      camera.position.set(0, 0, sceneConfig.camera.z);
      camera.lookAt(0, 0, 0);
      return;
    }
    const step = Math.min(delta, 0.1);
    camera.position.x = damp(camera.position.x, sceneSignals.pointerX * 0.3, 2, step);
    camera.position.y = damp(camera.position.y, -sceneSignals.pointerY * 0.2, 2, step);
    camera.lookAt(0, 0, 0);
  });

  return null;
}
