"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { particleShader } from "@/components/three/shaders";
import { layout } from "@/components/three/scene-state";
import { createRandom } from "@/lib/utils";

const WRAP_HEIGHT = 14;

/** Ambient depth particles that drift and parallax with scroll across the whole page. */
export default function Dust({ count, palette, reducedMotion }) {
  const materialRef = useRef(null);

  const attributes = useMemo(() => {
    const random = createRandom(11);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const scales = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() - 0.5) * 28;
      positions[i * 3 + 1] = (random() - 0.5) * WRAP_HEIGHT;
      positions[i * 3 + 2] = -10 + random() * 11;
      seeds[i] = random();
      scales[i] = 0.35 + random() * 1.1;
    }
    return { positions, seeds, scales };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 42 },
      uPixelRatio: { value: 1 },
      uOpacity: { value: 0.5 },
      uScroll: { value: 0 },
      uWrap: { value: WRAP_HEIGHT },
      uColorA: { value: new THREE.Color(palette.fg) },
      uColorB: { value: new THREE.Color(palette.accent3) },
      uColorC: { value: new THREE.Color(palette.accent2) },
    }),
    [palette],
  );

  useFrame((state) => {
    const material = materialRef.current;
    if (!material) return;
    material.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    material.uniforms.uScroll.value = (layout.scrollY / Math.max(1, layout.innerH)) * layout.worldH * 0.55;
  });

  return (
    <points frustumCulled={false} renderOrder={-2}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[attributes.positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[attributes.seeds, 1]} />
        <bufferAttribute attach="attributes-aScale" args={[attributes.scales, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={particleShader.vertex}
        fragmentShader={particleShader.fragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
