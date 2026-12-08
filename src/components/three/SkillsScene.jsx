"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { energyCoreShader, lineAlphaShader, particleShader } from "@/components/three/shaders";
import { anchor, damp, easeOutCubic, layout, lerp, section, smooth } from "@/components/three/scene-state";
import { getExperienceState, sceneSignals, setExperienceState } from "@/lib/experience-store";
import { createRandom } from "@/lib/utils";

const ORBIT_TILTS = [
  [0.45, 0.25],
  [1.25, -0.6],
  [0.8, 1.0],
  [1.45, -1.3],
  [0.6, 1.9],
];
const NODE_RADIUS = 0.042;
const EXTENT = 1.02;

/* Frame temporaries (one canvas, so module scope is safe and allocation-free). */
const tmpMatrix = new THREE.Matrix4();
const tmpPosition = new THREE.Vector3();
const tmpCamera = new THREE.Vector3();
const tmpScale = new THREE.Vector3();
const tmpQuaternion = new THREE.Quaternion();
const tmpColor = new THREE.Color();
const activePosition = new THREE.Vector3();
const tmpProjected = new THREE.Vector3();

/** DOM label (rendered by SkillInspector) that follows the active node on screen. */
function getLabel(cache) {
  if (!cache.current || !cache.current.isConnected) cache.current = document.getElementById("skill-orbit-label");
  return cache.current;
}

/**
 * Technology universe: one tilted orbit per skill category, one node per
 * skill. Hover/tap (or the HTML list) selects a node: it moves toward the
 * camera and glows while the others dim. It unfolds from the hero orb's core.
 */
export default function SkillsScene({ skills, categories, palette, settings, reducedMotion }) {
  const groupRef = useRef(null);
  const nodesRef = useRef(null);
  const hitRef = useRef(null);
  const halosRef = useRef(null);
  const spokesRef = useRef(null);
  const orbitRefs = useRef([]);
  const coreRef = useRef(null);
  const labelRef = useRef(null);
  const activationRef = useRef(new Float32Array(0));

  const model = useMemo(() => {
    const random = createRandom(3);
    const orbitCount = Math.max(1, categories.length);
    const orbits = categories.map((category, index) => {
      const [tiltX, tiltZ] = ORBIT_TILTS[index % ORBIT_TILTS.length];
      const euler = new THREE.Euler(tiltX, 0, tiltZ);
      const e1 = new THREE.Vector3(1, 0, 0).applyEuler(euler);
      const e2 = new THREE.Vector3(0, 0, 1).applyEuler(euler);
      const radius = 0.42 + (index / Math.max(1, orbitCount - 1)) * 0.56;
      const speed = (0.05 + random() * 0.05) * (index % 2 === 0 ? 1 : -1);
      const ring = new Float32Array(129 * 3);
      for (let i = 0; i <= 128; i += 1) {
        const angle = (i / 128) * Math.PI * 2;
        ring[i * 3] = e1.x * Math.cos(angle) + e2.x * Math.sin(angle);
        ring[i * 3 + 1] = e1.y * Math.cos(angle) + e2.y * Math.sin(angle);
        ring[i * 3 + 2] = e1.z * Math.cos(angle) + e2.z * Math.sin(angle);
      }
      return { id: category.id, e1, e2, radius, speed, ring };
    });
    const orbitIndex = new Map(orbits.map((orbit, index) => [orbit.id, index]));
    const counts = new Map();
    const nodes = skills.map((skill) => {
      const orbit = orbitIndex.get(skill.category) ?? orbits.length - 1;
      const slot = counts.get(orbit) ?? 0;
      counts.set(orbit, slot + 1);
      return { orbit, slot, phase: random() * 0.4 };
    });
    nodes.forEach((node) => {
      node.angle = (node.slot / counts.get(node.orbit)) * Math.PI * 2 + node.phase + node.orbit * 0.7;
    });
    const colors = orbits.map((_, index) => new THREE.Color(palette.categories[index % palette.categories.length]));
    return { orbits, nodes, colors, white: new THREE.Color(palette.fg) };
  }, [skills, categories, palette]);

  const buffers = useMemo(() => {
    const random = createRandom(5);
    return {
      spokePositions: new Float32Array(skills.length * 6),
      spokeAlphas: new Float32Array(skills.length * 2),
      haloPositions: new Float32Array(skills.length * 3),
      haloSeeds: Float32Array.from({ length: skills.length }, () => 0.62 + random() * 0.2),
      haloScales: new Float32Array(skills.length).fill(1),
    };
  }, [skills.length]);

  const uniforms = useMemo(
    () => ({
      core: {
        uTime: { value: 0 },
        uAmp: { value: 0.014 },
        uIntensity: { value: 1.2 },
        uOpacity: { value: 1 },
        uColorA: { value: new THREE.Color(palette.accent).multiplyScalar(0.55) },
        uColorB: { value: new THREE.Color(palette.accent2) },
        uColorC: { value: new THREE.Color(palette.accent3) },
      },
      halos: {
        uTime: { value: 0 },
        uSize: { value: 150 },
        uPixelRatio: { value: 1 },
        uOpacity: { value: 0 },
        uScroll: { value: 0 },
        uWrap: { value: 0 },
        uColorA: { value: new THREE.Color(palette.accent3) },
        uColorB: { value: new THREE.Color(palette.accent2) },
        uColorC: { value: new THREE.Color(palette.fg) },
      },
      spokes: {
        uColor: { value: new THREE.Color(palette.accent3) },
        uOpacity: { value: 0 },
      },
    }),
    [palette],
  );

  useLayoutEffect(() => {
    const bounds = new THREE.Sphere(new THREE.Vector3(), 1.5);
    if (nodesRef.current) nodesRef.current.boundingSphere = bounds;
    if (hitRef.current) hitRef.current.boundingSphere = bounds.clone();
    nodesRef.current?.setColorAt(0, model.white);
  }, [model]);

  useFrame((frame, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;
    const delta = Math.min(rawDelta, 0.1);
    const skillsAnchor = anchor("skills");
    const enter = section("skills").enter;
    const exit = smooth(0.25, 0.85, section("projects").enter);
    const weight = smooth(0.12, 0.65, enter) * (1 - exit);
    const visible = skillsAnchor.visible && section("skills").visible && weight > 0.002;
    group.visible = visible;
    const label = getLabel(labelRef);
    const showLabel = visible && settings.interactive;
    if (label && !showLabel && label.style.opacity !== "0") label.style.opacity = "0";
    if (!visible) return;

    const time = frame.clock.elapsedTime;
    const spread = easeOutCubic(smooth(0.12, 0.8, enter));
    const join = smooth(0, 0.55, enter);
    group.position.set(lerp(layout.orb.x, skillsAnchor.x, join), lerp(layout.orb.y, skillsAnchor.y, join), -exit * 2.5);
    group.scale.setScalar(Math.max((skillsAnchor.size / (2 * EXTENT)) * lerp(0.35, 1, spread), 0.0001));
    if (!reducedMotion) {
      group.rotation.y = damp(group.rotation.y, sceneSignals.pointerX * 0.25, 2, delta);
      group.rotation.x = damp(group.rotation.x, sceneSignals.pointerY * 0.15, 2, delta);
    }

    if (activationRef.current.length !== skills.length) activationRef.current = new Float32Array(skills.length);
    const activation = activationRef.current;
    const active = getExperienceState().activeSkill;
    const nodes = nodesRef.current;
    const hits = hitRef.current;
    const haloGeometry = halosRef.current.geometry;
    const spokeGeometry = spokesRef.current.geometry;
    let hasActive = false;
    tmpCamera.copy(frame.camera.position).sub(group.position).normalize();

    model.nodes.forEach((node, index) => {
      const orbit = model.orbits[node.orbit];
      const angle = node.angle + (reducedMotion ? 0 : time * orbit.speed);
      const radius = orbit.radius * spread;
      tmpPosition
        .copy(orbit.e1)
        .multiplyScalar(Math.cos(angle) * radius)
        .addScaledVector(orbit.e2, Math.sin(angle) * radius);

      activation[index] = damp(activation[index], index === active ? 1 : 0, 6, delta);
      const a = activation[index];
      tmpPosition.addScaledVector(tmpCamera, a * 0.28);

      tmpScale.setScalar(NODE_RADIUS * (0.85 + a * 0.85));
      tmpMatrix.compose(tmpPosition, tmpQuaternion, tmpScale);
      nodes.setMatrixAt(index, tmpMatrix);
      tmpColor.copy(model.colors[node.orbit]).multiplyScalar(0.55 + a * 0.45).lerp(model.white, a * 0.35);
      nodes.setColorAt(index, tmpColor);

      tmpScale.setScalar(0.13);
      tmpMatrix.compose(tmpPosition, tmpQuaternion, tmpScale);
      hits.setMatrixAt(index, tmpMatrix);

      haloGeometry.attributes.position.setXYZ(index, tmpPosition.x, tmpPosition.y, tmpPosition.z);
      haloGeometry.attributes.aScale.setX(index, 0.5 + a * 1.7);
      spokeGeometry.attributes.position.setXYZ(index * 2 + 1, tmpPosition.x, tmpPosition.y, tmpPosition.z);
      spokeGeometry.attributes.aAlpha.setX(index * 2, 0.02 + a * 0.15);
      spokeGeometry.attributes.aAlpha.setX(index * 2 + 1, 0.1 + a * 0.75);
      if (index === active) {
        activePosition.copy(tmpPosition);
        hasActive = true;
      }
    });

    nodes.instanceMatrix.needsUpdate = true;
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
    hits.instanceMatrix.needsUpdate = true;
    haloGeometry.attributes.position.needsUpdate = true;
    haloGeometry.attributes.aScale.needsUpdate = true;
    spokeGeometry.attributes.position.needsUpdate = true;
    spokeGeometry.attributes.aAlpha.needsUpdate = true;

    nodes.material.opacity = weight;
    const halo = halosRef.current.material.uniforms;
    halo.uTime.value = reducedMotion ? 0 : time;
    halo.uPixelRatio.value = frame.gl.getPixelRatio();
    halo.uOpacity.value = weight * 0.55;
    spokesRef.current.material.uniforms.uOpacity.value = weight;

    const activeOrbit = model.nodes[active]?.orbit ?? -1;
    orbitRefs.current.forEach((line, index) => {
      if (!line) return;
      line.scale.setScalar(Math.max(model.orbits[index].radius * spread, 0.0001));
      line.material.opacity = weight * (index === activeOrbit ? 0.42 : 0.12);
    });

    coreRef.current.material.uniforms.uTime.value = time;
    coreRef.current.scale.setScalar(lerp(1.5, 1, spread));

    if (label && showLabel) {
      if (!hasActive) {
        label.style.opacity = "0";
        return;
      }
      group.updateMatrixWorld();
      tmpProjected.copy(activePosition).applyMatrix4(group.matrixWorld).project(frame.camera);
      const x = ((tmpProjected.x + 1) / 2) * frame.size.width;
      const y = ((1 - tmpProjected.y) / 2) * frame.size.height;
      label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -190%)`;
      label.style.opacity = weight.toFixed(3);
      const key = String(active);
      if (label.dataset.index !== key) {
        const skill = skills[active];
        label.dataset.index = key;
        label.textContent = skill ? `${skill.symbol ?? ""} · ${skill.name}` : "";
      }
    }
  });

  const select = (event) => {
    event.stopPropagation();
    const index = event.instanceId;
    if (typeof index !== "number") return;
    sceneSignals.hoveredSkill = index;
    document.documentElement.dataset.sceneHover = "true";
    if (getExperienceState().activeSkill !== index) setExperienceState({ activeSkill: index });
  };
  const release = () => {
    sceneSignals.hoveredSkill = -1;
    document.documentElement.dataset.sceneHover = "false";
  };

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.11, 8]} />
        <shaderMaterial
          uniforms={uniforms.core}
          vertexShader={energyCoreShader.vertex}
          fragmentShader={energyCoreShader.fragment}
          toneMapped={false}
        />
      </mesh>

      {model.orbits.map((orbit, index) => (
        <lineLoop
          key={orbit.id}
          ref={(node) => {
            orbitRefs.current[index] = node;
          }}
        >
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[orbit.ring, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={palette.fg} transparent opacity={0.12} depthWrite={false} toneMapped={false} />
        </lineLoop>
      ))}

      <lineSegments ref={spokesRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[buffers.spokePositions, 3]} usage={THREE.DynamicDrawUsage} />
          <bufferAttribute attach="attributes-aAlpha" args={[buffers.spokeAlphas, 1]} usage={THREE.DynamicDrawUsage} />
        </bufferGeometry>
        <shaderMaterial
          uniforms={uniforms.spokes}
          vertexShader={lineAlphaShader.vertex}
          fragmentShader={lineAlphaShader.fragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </lineSegments>

      <instancedMesh ref={nodesRef} args={[undefined, undefined, skills.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial metalness={0.55} roughness={0.25} envMapIntensity={1.4} transparent />
      </instancedMesh>

      <points ref={halosRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[buffers.haloPositions, 3]} usage={THREE.DynamicDrawUsage} />
          <bufferAttribute attach="attributes-aSeed" args={[buffers.haloSeeds, 1]} />
          <bufferAttribute attach="attributes-aScale" args={[buffers.haloScales, 1]} usage={THREE.DynamicDrawUsage} />
        </bufferGeometry>
        <shaderMaterial
          uniforms={uniforms.halos}
          vertexShader={particleShader.vertex}
          fragmentShader={particleShader.fragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <instancedMesh
        ref={hitRef}
        args={[undefined, undefined, skills.length]}
        onPointerOver={settings.interactive ? select : undefined}
        onPointerOut={settings.interactive ? release : undefined}
        onClick={select}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </instancedMesh>
    </group>
  );
}
