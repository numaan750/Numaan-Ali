"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { glowShader, particleShader, pathwayShader } from "@/components/three/shaders";
import { damp, layout, section, smooth } from "@/components/three/scene-state";
import { createRandom } from "@/lib/utils";

const SPARKS = 16;
const DEPTHS = [0, -0.5, 0.2, -0.35, 0.1, -0.45];
const tmpPoint = new THREE.Vector3();

/** Builds a flowing 3D curve through the milestone anchors (in section-local space). */
function buildPath(offsets, nodeSize) {
  const lead = nodeSize * 2.6;
  const points = [new THREE.Vector3(offsets[0][0], offsets[0][1] + lead, -0.4)];
  offsets.forEach(([x, y], index) => {
    const z = DEPTHS[index % DEPTHS.length];
    points.push(new THREE.Vector3(x, y, z));
    const next = offsets[index + 1];
    if (next) {
      /* Leave the node vertically, cross between rows (weaving in depth), arrive from above. */
      const gap = next[1] - y;
      const nextZ = DEPTHS[(index + 1) % DEPTHS.length];
      points.push(new THREE.Vector3(x, y + gap * 0.36, z - 0.35));
      points.push(new THREE.Vector3(next[0], next[1] - gap * 0.36, nextZ + 0.35));
    }
  });
  const last = offsets[offsets.length - 1];
  points.push(new THREE.Vector3(last[0], last[1] - lead, -0.3));
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");

  const samples = 240;
  const heights = new Float32Array(samples + 1);
  for (let i = 0; i <= samples; i += 1) heights[i] = curve.getPointAt(i / samples, tmpPoint).y;

  const nodeT = offsets.map(([x, y]) => {
    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i <= samples; i += 1) {
      curve.getPointAt(i / samples, tmpPoint);
      const distance = (tmpPoint.x - x) ** 2 + (tmpPoint.y - y) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i / samples;
      }
    }
    return best;
  });

  return { curve, heights, samples, nodeT, nodeSize, nodes: offsets };
}

/**
 * Continuous luminous pathway connecting the process milestones. The path
 * draws itself so its glowing head tracks the reading line (55% of the
 * viewport), lighting each milestone ring as it arrives.
 */
export default function ProcessScene({ palette, reducedMotion }) {
  const groupRef = useRef(null);
  const tubeRef = useRef(null);
  const sparksRef = useRef(null);
  const ringRefs = useRef([]);
  const glowRefs = useRef([]);
  const signatureRef = useRef("");
  const progressRef = useRef(0);
  const [path, setPath] = useState(null);

  const uniforms = useMemo(
    () => ({
      tube: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uOpacity: { value: 0 },
        uColorA: { value: new THREE.Color(palette.accent2) },
        uColorB: { value: new THREE.Color(palette.accent) },
      },
      sparks: {
        uTime: { value: 0 },
        uSize: { value: 80 },
        uPixelRatio: { value: 1 },
        uOpacity: { value: 0 },
        uScroll: { value: 0 },
        uWrap: { value: 0 },
        uColorA: { value: new THREE.Color(palette.accent2) },
        uColorB: { value: new THREE.Color(palette.fg) },
        uColorC: { value: new THREE.Color(palette.accent3) },
      },
    }),
    [palette],
  );

  const glowUniforms = useMemo(
    () =>
      (path?.nodes ?? []).map(() => ({
        uOpacity: { value: 0 },
        uColorA: { value: new THREE.Color(palette.accent2) },
        uColorB: { value: new THREE.Color(palette.accent) },
      })),
    [path, palette],
  );

  const sparkData = useMemo(() => {
    const random = createRandom(9);
    return {
      positions: new Float32Array(SPARKS * 3),
      seeds: Float32Array.from({ length: SPARKS }, () => random()),
      scales: Float32Array.from({ length: SPARKS }, () => 0.5 + random() * 0.9),
    };
  }, []);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    const anchors = layout.process;
    const processSection = section("process");
    if (!group) return;
    if (anchors.length < 2 || !processSection.visible || !anchors[0].visible) {
      group.visible = false;
      return;
    }

    const base = anchors[0];
    const offsets = anchors.map((entry) => [entry.x - base.x, entry.y - base.y]);
    const signature = `${offsets.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join("|")}|${base.w.toFixed(2)}`;
    if (signature !== signatureRef.current) {
      signatureRef.current = signature;
      setPath(buildPath(offsets, base.w));
    }
    if (!path || !tubeRef.current) {
      group.visible = false;
      return;
    }

    group.visible = true;
    group.position.set(base.x, base.y, 0);
    const delta = Math.min(rawDelta, 0.1);
    const time = state.clock.elapsedTime;

    /* Head of the path follows the reading line at 55% of the visible viewport. */
    const lineY = -((0.55 * layout.innerH) / layout.vh - 0.5) * layout.worldH - base.y;
    let target = 0;
    if (lineY <= path.heights[path.samples]) target = 1;
    else if (lineY < path.heights[0]) {
      for (let i = 1; i <= path.samples; i += 1) {
        if (path.heights[i] <= lineY) {
          const span = path.heights[i - 1] - path.heights[i] || 1;
          target = (i - 1 + (path.heights[i - 1] - lineY) / span) / path.samples;
          break;
        }
      }
    }
    progressRef.current = reducedMotion ? target : damp(progressRef.current, target, 7, delta);
    const progress = progressRef.current;
    const fade = smooth(0.0, 0.25, processSection.enter) * (1 - smooth(0.92, 1, processSection.progress));

    const tube = tubeRef.current.material.uniforms;
    tube.uTime.value = reducedMotion ? 0 : time;
    tube.uProgress.value = progress;
    tube.uOpacity.value = fade;

    path.nodes.forEach((_, index) => {
      const ring = ringRefs.current[index];
      const glow = glowRefs.current[index];
      if (!ring || !glow) return;
      const lit = smooth(path.nodeT[index] - 0.015, path.nodeT[index] + 0.02, progress);
      ring.scale.setScalar(path.nodeSize * (0.68 + lit * 0.14));
      if (!reducedMotion) ring.rotation.z += delta * (0.2 + lit * 0.8);
      ring.material.emissiveIntensity = 0.15 + lit * 1.6;
      ring.material.opacity = fade * (0.35 + lit * 0.65);
      glow.scale.setScalar(path.nodeSize * (1.6 + lit * 1.6));
      glow.material.uniforms.uOpacity.value = fade * lit * 0.6;
    });

    const sparks = sparksRef.current;
    if (sparks) {
      const positions = sparks.geometry.attributes.position;
      for (let i = 0; i < SPARKS; i += 1) {
        const t = Math.max(0.0001, ((sparkData.seeds[i] + time * 0.035 * (0.6 + sparkData.scales[i])) % 1) * progress);
        path.curve.getPointAt(Math.min(t, 1), tmpPoint);
        positions.setXYZ(i, tmpPoint.x, tmpPoint.y, tmpPoint.z);
      }
      positions.needsUpdate = true;
      const sparkUniforms = sparks.material.uniforms;
      sparkUniforms.uTime.value = time;
      sparkUniforms.uPixelRatio.value = state.gl.getPixelRatio();
      sparkUniforms.uOpacity.value = fade * (reducedMotion ? 0 : 0.85);
    }
  });

  const tubeRadius = path ? Math.max(0.006, path.nodeSize * 0.03) : 0.01;

  return (
    <group ref={groupRef} visible={false}>
      {path ? (
        <>
          <mesh ref={tubeRef} frustumCulled={false}>
            <tubeGeometry args={[path.curve, 420, tubeRadius, 8, false]} />
            <shaderMaterial
              uniforms={uniforms.tube}
              vertexShader={pathwayShader.vertex}
              fragmentShader={pathwayShader.fragment}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>

          {path.nodes.map(([x, y], index) => (
            <group key={index} position={[x, y, DEPTHS[index % DEPTHS.length]]}>
              <mesh
                ref={(node) => {
                  glowRefs.current[index] = node;
                }}
                position={[0, 0, -0.2]}
              >
                <planeGeometry args={[1, 1]} />
                <shaderMaterial
                  uniforms={glowUniforms[index]}
                  vertexShader={glowShader.vertex}
                  fragmentShader={glowShader.fragment}
                  transparent
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </mesh>
              <mesh
                ref={(node) => {
                  ringRefs.current[index] = node;
                }}
                rotation={[1.1, 0.25 * (index % 2 ? 1 : -1), 0]}
              >
                <torusGeometry args={[1, 0.022, 12, 120]} />
                <meshStandardMaterial
                  color={palette.fg2}
                  emissive={palette.accent2}
                  emissiveIntensity={0.2}
                  metalness={1}
                  roughness={0.2}
                  envMapIntensity={1.6}
                  transparent
                />
              </mesh>
            </group>
          ))}

          <points ref={sparksRef} frustumCulled={false}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[sparkData.positions, 3]} usage={THREE.DynamicDrawUsage} />
              <bufferAttribute attach="attributes-aSeed" args={[sparkData.seeds, 1]} />
              <bufferAttribute attach="attributes-aScale" args={[sparkData.scales, 1]} />
            </bufferGeometry>
            <shaderMaterial
              uniforms={uniforms.sparks}
              vertexShader={particleShader.vertex}
              fragmentShader={particleShader.fragment}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </>
      ) : null}
    </group>
  );
}
