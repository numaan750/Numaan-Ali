"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Studio reflections without downloading HDR files: a few emissive "light
 * boxes" are baked once into a prefiltered environment map, which gives the
 * metal and glass their controlled highlights.
 */
export default function SceneEnvironment({ palette }) {
  const getState = useThree((state) => state.get);

  useEffect(() => {
    const { gl, scene } = getState();
    const pmrem = new THREE.PMREMGenerator(gl);
    const studio = new THREE.Scene();
    const plane = new THREE.PlaneGeometry(1, 1);
    const ring = new THREE.RingGeometry(0.82, 1, 64);
    const materials = [];

    const addPanel = (geometry, color, intensity, position, rotation, scale) => {
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
        toneMapped: false,
      });
      materials.push(material);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      mesh.scale.set(...scale);
      studio.add(mesh);
    };

    addPanel(plane, "#ffffff", 2.6, [0, 6, 1], [Math.PI / 2, 0, 0], [9, 6, 1]);
    addPanel(plane, palette.accent, 3.2, [-7, 0.5, 1], [0, Math.PI / 2, 0], [3, 8, 1]);
    addPanel(plane, palette.accent2, 2.6, [7, -0.5, 0], [0, -Math.PI / 2, 0], [3, 8, 1]);
    addPanel(plane, "#ffffff", 1.6, [0, -0.6, 8], [0, Math.PI, 0], [12, 0.8, 1]);
    addPanel(plane, "#ffffff", 0.9, [0, -6, 0], [-Math.PI / 2, 0, 0], [6, 6, 1]);
    addPanel(ring, "#ffffff", 2.2, [3, 3.5, -7], [0, 0, 0], [3, 3, 1]);

    const target = pmrem.fromScene(studio, 0.035);
    scene.environment = target.texture;

    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
      plane.dispose();
      ring.dispose();
      materials.forEach((material) => material.dispose());
    };
  }, [getState, palette]);

  return null;
}
