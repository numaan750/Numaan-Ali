"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dataPathShader, fresnelGlassShader, glowShader } from "@/components/three/shaders";
import { anchor, damp, easeOutCubic, lerp, section, smooth } from "@/components/three/scene-state";
import { sceneSignals } from "@/lib/experience-store";
import { createRandom } from "@/lib/utils";

/* Fit radius: the ring (r = 1.6) spans ~80% of the anchor; shards may drift past it. */
const EXTENT = 2.0;
const tmpMatrix = new THREE.Matrix4();
const tmpPosition = new THREE.Vector3();
const tmpQuaternion = new THREE.Quaternion();
const tmpEuler = new THREE.Euler();
const tmpScale = new THREE.Vector3();

/** Instancing-aware variant of the fresnel glass shader for the shards. */
const shardVertex = fresnelGlassShader.vertex
  .replace(
    "vec4 mv = modelViewMatrix * vec4(position, 1.0);",
    "mat4 local = mat4(1.0);\n      #ifdef USE_INSTANCING\n        local = instanceMatrix;\n      #endif\n      vec4 mv = modelViewMatrix * local * vec4(position, 1.0);",
  )
  .replace("vNormalV = normalize(normalMatrix * normal);", "vNormalV = normalize(normalMatrix * mat3(local) * normal);");

/**
 * Final composition: a polished metal ring wrapped in a luminous orbit, with
 * glass shards that gather around it as the section scrolls into view.
 * The whole object leans toward the pointer.
 */
export default function ContactScene({ count, palette, reducedMotion }) {
  const groupRef = useRef(null);
  const ringGroupRef = useRef(null);
  const ringRef = useRef(null);
  const orbitRef = useRef(null);
  const haloRingRef = useRef(null);
  const shardsRef = useRef(null);
  const glowRef = useRef(null);

  const shards = useMemo(() => {
    const random = createRandom(31);
    return Array.from({ length: count }, (_, index) => ({
      angle: (index / count) * Math.PI * 2 + random() * 0.4,
      radius: 1.85 + random() * 0.55,
      height: (random() - 0.5) * 0.9,
      size: 0.07 + random() * 0.09,
      stretch: 1.4 + random() * 1.6,
      spin: (random() - 0.5) * 1.2,
      speed: 0.06 + random() * 0.08,
      scatter: new THREE.Vector3(random() - 0.5, random() - 0.5, random() * 0.5).multiplyScalar(9),
    }));
  }, [count]);

  const uniforms = useMemo(
    () => ({
      orbit: {
        uTime: { value: 0 },
        uSpeed: { value: 0.07 },
        uOffset: { value: 0 },
        uRepeat: { value: 3 },
        uOpacity: { value: 0 },
        uColor: { value: new THREE.Color(palette.accent2) },
      },
      shards: {
        uRimA: { value: new THREE.Color(palette.accent3) },
        uRimB: { value: new THREE.Color(palette.accent2) },
        uTint: { value: new THREE.Color(palette.accent) },
        uOpacity: { value: 0 },
        uBase: { value: 0.06 },
        uSpecular: { value: 1 },
        uPower: { value: 1.8 },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uSweep: { value: -3 },
      },
      glow: {
        uOpacity: { value: 0 },
        uColorA: { value: new THREE.Color(palette.accent) },
        uColorB: { value: new THREE.Color(palette.accent2) },
      },
    }),
    [palette],
  );

  useLayoutEffect(() => {
    if (shardsRef.current) shardsRef.current.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);
  }, []);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;
    const contactAnchor = anchor("contact");
    const contact = section("contact");
    const visible = contactAnchor.visible && contact.visible;
    group.visible = visible;
    if (!visible) return;

    const delta = Math.min(rawDelta, 0.1);
    const time = state.clock.elapsedTime;
    const assemble = reducedMotion ? 1 : easeOutCubic(smooth(0.05, 0.8, contact.enter));
    group.position.set(contactAnchor.x, contactAnchor.y, 0);
    group.scale.setScalar(Math.max(contactAnchor.size / (2 * EXTENT), 0.0001));

    const ringGroup = ringGroupRef.current;
    const px = reducedMotion ? 0 : sceneSignals.pointerX;
    const py = reducedMotion ? 0 : sceneSignals.pointerY;
    /* Edge-on → open: the assembled tilt leaves a tall opening that frames the copy. */
    ringGroup.rotation.x = damp(ringGroup.rotation.x, lerp(1.52, 0.78, assemble) + py * 0.14, 2.5, delta);
    ringGroup.rotation.y = damp(ringGroup.rotation.y, px * 0.32, 2.5, delta);
    if (!reducedMotion) {
      ringRef.current.rotation.z += delta * 0.12;
      orbitRef.current.rotation.z -= delta * 0.05;
      haloRingRef.current.rotation.x += delta * 0.07;
    }
    ringGroup.scale.setScalar(lerp(0.82, 1, assemble));

    orbitRef.current.material.uniforms.uTime.value = time;
    orbitRef.current.material.uniforms.uOpacity.value = assemble;
    haloRingRef.current.material.opacity = 0.55 * assemble;
    glowRef.current.material.uniforms.uOpacity.value = 0.5 * assemble;

    const mesh = shardsRef.current;
    shards.forEach((shard, index) => {
      const angle = shard.angle + (reducedMotion ? 0 : time * shard.speed);
      const scatter = 1 - assemble;
      tmpPosition.set(Math.cos(angle) * shard.radius, shard.height, Math.sin(angle) * shard.radius * 0.45);
      tmpPosition.addScaledVector(shard.scatter, scatter);
      tmpEuler.set(time * shard.spin + index, time * shard.spin * 0.7, index * 0.6);
      tmpQuaternion.setFromEuler(tmpEuler);
      tmpScale.set(shard.size, shard.size * shard.stretch, shard.size);
      tmpMatrix.compose(tmpPosition, tmpQuaternion, tmpScale);
      mesh.setMatrixAt(index, tmpMatrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    const shardUniforms = mesh.material.uniforms;
    shardUniforms.uTime.value = time;
    shardUniforms.uOpacity.value = assemble;
    shardUniforms.uSweep.value = ((time * 0.4) % 3) * 2 - 3;
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={glowRef} position={[0, 0, -1.2]} scale={7}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          uniforms={uniforms.glow}
          vertexShader={glowShader.vertex}
          fragmentShader={glowShader.fragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <group ref={ringGroupRef} rotation={[1.52, 0, -0.18]}>
        <mesh ref={ringRef}>
          <torusGeometry args={[1.6, 0.15, 64, 240]} />
          <meshPhysicalMaterial
            color={palette.fg2}
            metalness={1}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.7}
          />
        </mesh>
        <mesh ref={orbitRef} position={[0, 0, 0.01]}>
          <torusGeometry args={[1.82, 0.006, 8, 320]} />
          <shaderMaterial
            uniforms={uniforms.orbit}
            vertexShader={dataPathShader.vertex}
            fragmentShader={dataPathShader.fragment}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={haloRingRef} rotation={[0.5, 0.3, 0]}>
          <torusGeometry args={[2.15, 0.005, 8, 260]} />
          <meshStandardMaterial color={palette.fg} metalness={1} roughness={0.25} transparent opacity={0} />
        </mesh>
      </group>

      <instancedMesh ref={shardsRef} args={[undefined, undefined, count]}>
        <octahedronGeometry args={[1, 0]} />
        <shaderMaterial
          uniforms={uniforms.shards}
          vertexShader={shardVertex}
          fragmentShader={fresnelGlassShader.fragment}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
