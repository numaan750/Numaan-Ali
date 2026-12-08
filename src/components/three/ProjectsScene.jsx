"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { paneShader } from "@/components/three/shaders";
import { layout, section, smooth } from "@/components/three/scene-state";
import { createRandom } from "@/lib/utils";

/**
 * Translucent interface panes drifting deep behind the project showcase.
 * Their depth parallax and slow rotation make the gallery feel spatial
 * without competing with the (HTML) project cards.
 */
export default function ProjectsScene({ count, palette, reducedMotion }) {
  const groupRef = useRef(null);
  const paneRefs = useRef([]);

  const panes = useMemo(() => {
    const random = createRandom(21);
    return Array.from({ length: count }, (_, index) => {
      const side = index % 2 === 0 ? -1 : 1;
      return {
        x: side * (0.72 + random() * 0.3),
        y: (random() - 0.5) * 1.6,
        z: -2.5 - random() * 4.5,
        width: 1.7 + random() * 1.4,
        rotationY: -side * (0.25 + random() * 0.3),
        rotationX: (random() - 0.5) * 0.25,
        drift: 0.6 + random() * 0.9,
        seed: random(),
      };
    });
  }, [count]);

  const uniformSets = useMemo(
    () =>
      panes.map((pane, index) => ({
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uSeed: { value: pane.seed },
        uAspect: { value: 1.6 },
        uColorA: { value: new THREE.Color(index % 2 ? palette.accent2 : palette.accent) },
        uColorB: { value: new THREE.Color(palette.accent3) },
      })),
    [panes, palette],
  );

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const projects = section("projects");
    const p = projects.progress;
    const weight = smooth(0.02, 0.16, p) * (1 - smooth(0.84, 0.98, p));
    group.visible = projects.visible && weight > 0.002;
    if (!group.visible) return;
    const time = reducedMotion ? 0 : state.clock.elapsedTime;

    panes.forEach((pane, index) => {
      const mesh = paneRefs.current[index];
      if (!mesh) return;
      const depth = (pane.z + 7) / 4.5;
      const spread = 1 + Math.abs(pane.z) * 0.18;
      mesh.position.set(
        pane.x * layout.worldW * 0.5 * spread,
        pane.y * layout.worldH * 0.5 * spread + (p - 0.5) * pane.drift * 3.2 * (0.6 + depth),
        pane.z,
      );
      mesh.rotation.set(pane.rotationX + Math.sin(time * 0.2 + pane.seed * 6) * 0.04, pane.rotationY + (p - 0.5) * 0.5, 0);
      const uniforms = mesh.material.uniforms;
      uniforms.uTime.value = time;
      uniforms.uOpacity.value = weight * 0.6;
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {panes.map((pane, index) => (
        <mesh
          key={index}
          ref={(node) => {
            paneRefs.current[index] = node;
          }}
          scale={[pane.width, pane.width / 1.6, 1]}
        >
          <planeGeometry args={[1, 1]} />
          <shaderMaterial
            uniforms={uniformSets[index]}
            vertexShader={paneShader.vertex}
            fragmentShader={paneShader.fragment}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
