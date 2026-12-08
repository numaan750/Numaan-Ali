"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { dashedRingShader, dataPathShader, energyCoreShader, fresnelGlassShader, particleShader } from "@/components/three/shaders";
import {
  anchor,
  damp,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  layout,
  lerp,
  section,
  smooth,
} from "@/components/three/scene-state";
import { getIcosahedronEdgePositions, getIcosahedronVertexPositions } from "@/lib/geometry";
import { sceneSignals } from "@/lib/experience-store";
import { createRandom } from "@/lib/utils";

/** Outer radius of the composition (outer ring + margin), used to fit anchors. */
const EXTENT = 1.72;
const LATTICE_RADIUS = 0.6;

function buildArc(random, radius) {
  const axis = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
  const start = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), random() * Math.PI * 2);
  const e1 = start.clone().sub(axis.clone().multiplyScalar(start.dot(axis))).normalize();
  const e2 = new THREE.Vector3().crossVectors(axis, e1).normalize();
  const sweep = Math.PI * (1.1 + random() * 0.7);
  const points = [];
  for (let i = 0; i <= 48; i += 1) {
    const angle = (i / 48) * sweep;
    const wobble = 1 + Math.sin(angle * 3 + random()) * 0.025;
    points.push(
      e1
        .clone()
        .multiplyScalar(Math.cos(angle) * radius * wobble)
        .add(e2.clone().multiplyScalar(Math.sin(angle) * radius * wobble)),
    );
  }
  return new THREE.CatmullRomCurve3(points);
}

function octahedronEdges(radius) {
  const v = [
    [radius, 0, 0], [-radius, 0, 0], [0, radius, 0],
    [0, -radius, 0], [0, 0, radius], [0, 0, -radius],
  ];
  const pairs = [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5]];
  return new Float32Array(pairs.flatMap(([a, b]) => [...v[a], ...v[b]]));
}

export default function HeroScene({ palette, settings, reducedMotion }) {
  const rootRef = useRef(null);
  const tiltRef = useRef(null);
  const shellRef = useRef(null);
  const shellMaterialRef = useRef(null);
  const rimRef = useRef(null);
  const latticeRef = useRef(null);
  const innerLatticeRef = useRef(null);
  const nodesRef = useRef(null);
  const coreRef = useRef(null);
  const ringsRef = useRef(null);
  const ringRefs = useRef([]);
  const dashRef = useRef(null);
  const pathsRef = useRef(null);
  const particlesRef = useRef(null);
  const motion = useRef({ hover: 0, hoverTarget: 0, reveal: reducedMotion ? 1 : 0, spin: 0 });

  const transmission = settings.glass === "transmission";

  const lattice = useMemo(
    () => ({
      edges: getIcosahedronEdgePositions(LATTICE_RADIUS),
      vertices: getIcosahedronVertexPositions(LATTICE_RADIUS),
      inner: octahedronEdges(0.36),
    }),
    [],
  );

  const arcs = useMemo(() => {
    const random = createRandom(42);
    return [palette.accent, palette.accent2, palette.fg].map((color, index) => ({
      curve: buildArc(random, 0.9 - index * 0.06),
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 0.16 + index * 0.05 },
        uOffset: { value: index * 0.33 },
        uRepeat: { value: 1.5 },
        uOpacity: { value: 1 },
        uColor: { value: new THREE.Color(color) },
      },
    }));
  }, [palette]);

  const particles = useMemo(() => {
    const random = createRandom(7);
    const count = settings.orbParticles;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const scales = new Float32Array(count);
    const direction = new THREE.Vector3();
    for (let i = 0; i < count; i += 1) {
      direction.set(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
      const inside = random() < 0.28;
      const radius = inside ? 0.18 + random() * 0.66 : 1.12 + Math.pow(random(), 1.6) * 1.25;
      positions.set([direction.x * radius, direction.y * radius * (inside ? 1 : 0.82), direction.z * radius], i * 3);
      seeds[i] = random();
      scales[i] = inside ? 0.45 + random() * 0.5 : 0.5 + random() * 1.1;
    }
    return { positions, seeds, scales };
  }, [settings.orbParticles]);

  const uniforms = useMemo(
    () => ({
      core: {
        uTime: { value: 0 },
        uAmp: { value: 0.06 },
        uIntensity: { value: 1.15 },
        uOpacity: { value: 1 },
        uColorA: { value: new THREE.Color(palette.accent).multiplyScalar(0.55) },
        uColorB: { value: new THREE.Color(palette.accent2) },
        uColorC: { value: new THREE.Color(palette.accent3) },
      },
      glass: {
        uRimA: { value: new THREE.Color(palette.accent3) },
        uRimB: { value: new THREE.Color(palette.accent2) },
        uTint: { value: new THREE.Color(palette.accent) },
        uOpacity: { value: 1 },
        uBase: { value: 0.045 },
        uSpecular: { value: 1 },
        uPower: { value: 2.4 },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uSweep: { value: -3 },
      },
      rim: {
        uRimA: { value: new THREE.Color(palette.accent3) },
        uRimB: { value: new THREE.Color(palette.accent2) },
        uTint: { value: new THREE.Color(palette.accent) },
        uOpacity: { value: 0.85 },
        uBase: { value: 0 },
        uSpecular: { value: 0 },
        uPower: { value: 3.2 },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uSweep: { value: -3 },
      },
      dash: {
        uTime: { value: 0 },
        uDashes: { value: 64 },
        uOpacity: { value: 1 },
        uColor: { value: new THREE.Color(palette.accent2) },
      },
      particles: {
        uTime: { value: 0 },
        uSize: { value: 62 },
        uPixelRatio: { value: 1 },
        uOpacity: { value: 0 },
        uScroll: { value: 0 },
        uWrap: { value: 0 },
        uColorA: { value: new THREE.Color(palette.fg) },
        uColorB: { value: new THREE.Color(palette.accent3) },
        uColorC: { value: new THREE.Color(palette.accent2) },
      },
    }),
    [palette],
  );

  const background = useMemo(() => new THREE.Color(palette.bg), [palette]);

  useLayoutEffect(() => {
    const nodes = nodesRef.current;
    if (!nodes) return;
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < 12; i += 1) {
      matrix.makeTranslation(lattice.vertices[i * 3], lattice.vertices[i * 3 + 1], lattice.vertices[i * 3 + 2]);
      nodes.setMatrixAt(i, matrix);
    }
    nodes.instanceMatrix.needsUpdate = true;
  }, [lattice]);

  useFrame((state, rawDelta) => {
    const root = rootRef.current;
    if (!root) return;
    const delta = Math.min(rawDelta, 0.1);
    const time = state.clock.elapsedTime;
    const m = motion.current;
    const heroAnchor = anchor("hero");

    /* The orb lives only in the hero: it scrolls away with the section and stays hidden below it. */
    if (!heroAnchor.visible || !section("home").visible) {
      root.visible = false;
      if (shellMaterialRef.current) shellMaterialRef.current.visible = false;
      return;
    }

    /* Reveal: driven by the intro, or eased in locally when the scene loads late. */
    m.reveal = reducedMotion ? 1 : Math.min(1, m.reveal + delta / 1.5);
    const reveal = Math.min(1, sceneSignals.heroReveal) * m.reveal;

    const fit = 1 / (2 * EXTENT);
    const travel = easeOutCubic(Math.min(1, reveal * 1.15));
    const x = lerp(0, heroAnchor.x, travel);
    const y = lerp(0, heroAnchor.y, travel);
    const scale = heroAnchor.size * fit * lerp(1.85, 1, easeOutExpo(reveal));

    const visible = reveal > 0.001;
    root.visible = visible;
    if (shellMaterialRef.current) shellMaterialRef.current.visible = visible;
    layout.orb.x = x;
    layout.orb.y = y;
    layout.orb.scale = scale;
    if (!visible) return;

    const float = reducedMotion ? 0 : Math.sin(time * 0.6) * 0.05;
    root.position.set(x, y + float * scale, 0);
    root.scale.setScalar(Math.max(scale, 0.0001));

    /* Staged reveal: lattice (the seed) → glass bloom → rings → particles. */
    const latticeScale = easeOutBack(smooth(0, 0.45, reveal));
    latticeRef.current.scale.setScalar(Math.max(latticeScale, 0.0001));
    nodesRef.current.scale.setScalar(Math.max(latticeScale, 0.0001));
    innerLatticeRef.current.scale.setScalar(Math.max(latticeScale, 0.0001));
    shellRef.current.scale.setScalar(Math.max(easeOutCubic(smooth(0.1, 0.7, reveal)), 0.0001));
    rimRef.current.scale.setScalar(Math.max(easeOutCubic(smooth(0.1, 0.7, reveal)) * 1.004, 0.0001));
    ringsRef.current.scale.setScalar(Math.max(easeOutBack(smooth(0.28, 0.95, reveal)), 0.0001));
    pathsRef.current.scale.setScalar(Math.max(smooth(0.35, 0.9, reveal), 0.0001));
    coreRef.current.scale.setScalar(Math.max(smooth(0, 0.35, reveal), 0.0001));

    /* Pointer tilt + scroll orientation; layers respond at different rates. */
    m.hover = damp(m.hover, m.hoverTarget, 4, delta);
    const heroProgress = section("home").progress;
    const px = reducedMotion ? 0 : sceneSignals.pointerX;
    const py = reducedMotion ? 0 : sceneSignals.pointerY;
    const tilt = tiltRef.current;
    tilt.rotation.x = damp(tilt.rotation.x, py * 0.3 + heroProgress * 0.7, 2.2, delta);
    tilt.rotation.y = damp(tilt.rotation.y, px * 0.45 + heroProgress * 1.5, 2.2, delta);

    if (!reducedMotion) {
      const speed = 1 + m.hover * 1.4;
      latticeRef.current.rotation.y += delta * 0.18 * speed;
      latticeRef.current.rotation.x += delta * 0.05 * speed;
      nodesRef.current.rotation.copy(latticeRef.current.rotation);
      innerLatticeRef.current.rotation.y -= delta * 0.32 * speed;
      innerLatticeRef.current.rotation.z += delta * 0.12 * speed;
      ringRefs.current[0].rotation.z += delta * 0.24 * speed;
      ringRefs.current[1].rotation.x += delta * 0.18 * speed;
      ringRefs.current[2].rotation.z -= delta * 0.08 * speed;
      ringRefs.current[3].rotation.y += delta * 0.11 * speed;
      pathsRef.current.rotation.y -= delta * 0.09;
      particlesRef.current.rotation.y += delta * 0.025;
    }

    /* Material response: hover sharpens refraction and brightens the rim. */
    const core = coreRef.current.material.uniforms;
    core.uTime.value = time;
    core.uAmp.value = 0.055 + m.hover * 0.05;
    core.uIntensity.value = 1.15 + m.hover * 0.45;

    const sweep = ((time * 0.35) % 3) * 2.4 - 3.6;
    const rim = rimRef.current.material.uniforms;
    rim.uTime.value = time;
    rim.uHover.value = m.hover;
    rim.uSweep.value = sweep;

    const shellMaterial = shellMaterialRef.current;
    if (transmission && shellMaterial) {
      shellMaterial.chromaticAberration = 0.05 + m.hover * 0.22;
      shellMaterial.distortion = 0.22 + m.hover * 0.35;
      shellMaterial.temporalDistortion = reducedMotion ? 0 : 0.08 + m.hover * 0.1;
    } else if (shellMaterial) {
      shellMaterial.uniforms.uTime.value = time;
      shellMaterial.uniforms.uHover.value = m.hover;
      shellMaterial.uniforms.uSweep.value = sweep;
    }

    dashRef.current.material.uniforms.uTime.value = time;
    pathsRef.current.children.forEach((path) => {
      path.material.uniforms.uTime.value = time;
    });

    const points = particlesRef.current.material.uniforms;
    points.uTime.value = reducedMotion ? 0 : time;
    points.uPixelRatio.value = state.gl.getPixelRatio();
    points.uOpacity.value = smooth(0.35, 1, reveal) * 0.95;
  });

  const ringConfigs = [
    { radius: 0.8, tube: 0.009, rotation: [1.2, 0.3, 0] },
    { radius: 0.9, tube: 0.006, rotation: [0.4, 1.1, 0.6] },
    { radius: 1.55, tube: 0.011, rotation: [1.18, -0.42, 0] },
    { radius: 1.68, tube: 0.004, rotation: [1.42, 0.2, 0.9] },
  ];

  return (
    <group ref={rootRef} visible={false}>
      <group ref={tiltRef}>
        <mesh ref={coreRef} renderOrder={1}>
          <icosahedronGeometry args={[0.24, transmission ? 18 : 10]} />
          <shaderMaterial
            uniforms={uniforms.core}
            vertexShader={energyCoreShader.vertex}
            fragmentShader={energyCoreShader.fragment}
            toneMapped={false}
          />
        </mesh>

        <lineSegments ref={latticeRef} renderOrder={2}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[lattice.edges, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={palette.accent3} transparent opacity={0.75} depthWrite={false} toneMapped={false} />
        </lineSegments>

        <instancedMesh ref={nodesRef} args={[undefined, undefined, 12]} renderOrder={2}>
          <sphereGeometry args={[0.024, 16, 16]} />
          <meshStandardMaterial color={palette.fg} metalness={1} roughness={0.2} envMapIntensity={1.6} />
        </instancedMesh>

        <lineSegments ref={innerLatticeRef} renderOrder={2}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[lattice.inner, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={palette.accent2} transparent opacity={0.45} depthWrite={false} toneMapped={false} />
        </lineSegments>

        <group ref={pathsRef}>
          {arcs.map((arc, index) => (
            <mesh key={index} renderOrder={3}>
              <tubeGeometry args={[arc.curve, 160, 0.0055, 6, false]} />
              <shaderMaterial
                uniforms={arc.uniforms}
                vertexShader={dataPathShader.vertex}
                fragmentShader={dataPathShader.fragment}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>

        <group ref={ringsRef}>
          {ringConfigs.map((ring, index) =>
            index === 3 ? (
              <mesh
                key={index}
                ref={(node) => {
                  ringRefs.current[index] = node;
                  dashRef.current = node;
                }}
                rotation={ring.rotation}
                renderOrder={3}
              >
                <torusGeometry args={[ring.radius, ring.tube, 6, 260]} />
                <shaderMaterial
                  uniforms={uniforms.dash}
                  vertexShader={dashedRingShader.vertex}
                  fragmentShader={dashedRingShader.fragment}
                  transparent
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </mesh>
            ) : (
              <mesh
                key={index}
                ref={(node) => {
                  ringRefs.current[index] = node;
                }}
                rotation={ring.rotation}
              >
                <torusGeometry args={[ring.radius, ring.tube, 12, 200]} />
                <meshStandardMaterial color={palette.fg2} metalness={1} roughness={0.18} envMapIntensity={1.8} />
                {index === 2 ? (
                  <mesh position={[ring.radius, 0, 0]}>
                    <sphereGeometry args={[0.035, 16, 16]} />
                    <meshBasicMaterial color={palette.accent2} toneMapped={false} />
                  </mesh>
                ) : null}
              </mesh>
            ),
          )}
        </group>

        <mesh
          ref={shellRef}
          renderOrder={4}
          onPointerOver={settings.interactive ? () => (motion.current.hoverTarget = 1) : undefined}
          onPointerOut={settings.interactive ? () => (motion.current.hoverTarget = 0) : undefined}
        >
          <sphereGeometry args={[1, transmission ? 96 : 64, transmission ? 96 : 64]} />
          {transmission ? (
            <MeshTransmissionMaterial
              ref={shellMaterialRef}
              background={background}
              samples={6}
              resolution={512}
              thickness={0.55}
              roughness={0.06}
              ior={1.22}
              chromaticAberration={0.05}
              anisotropicBlur={0.15}
              distortion={0.22}
              distortionScale={0.35}
              temporalDistortion={0.08}
              clearcoat={1}
              clearcoatRoughness={0.08}
              attenuationColor={palette.accent3}
              attenuationDistance={3}
              color="#eef0ff"
              envMapIntensity={1.3}
            />
          ) : (
            <shaderMaterial
              ref={shellMaterialRef}
              uniforms={uniforms.glass}
              vertexShader={fresnelGlassShader.vertex}
              fragmentShader={fresnelGlassShader.fragment}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          )}
        </mesh>

        <mesh ref={rimRef} renderOrder={5}>
          <sphereGeometry args={[1, 64, 64]} />
          <shaderMaterial
            uniforms={uniforms.rim}
            vertexShader={fresnelGlassShader.vertex}
            fragmentShader={fresnelGlassShader.fragment}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        <points ref={particlesRef} frustumCulled={false} renderOrder={6}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particles.positions, 3]} />
            <bufferAttribute attach="attributes-aSeed" args={[particles.seeds, 1]} />
            <bufferAttribute attach="attributes-aScale" args={[particles.scales, 1]} />
          </bufferGeometry>
          <shaderMaterial
            uniforms={uniforms.particles}
            vertexShader={particleShader.vertex}
            fragmentShader={particleShader.fragment}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </group>
  );
}
