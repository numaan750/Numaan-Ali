"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { layout, SCENE_ANCHORS, SCENE_SECTIONS, VISIBLE_HEIGHT, clamp01 } from "@/components/three/scene-state";

function toWorld(rect, target) {
  const { vw, vh, worldW, worldH } = layout;
  target.visible = rect.width > 0 && rect.height > 0;
  target.x = ((rect.left + rect.width / 2) / vw - 0.5) * worldW;
  target.y = -((rect.top + rect.height / 2) / vh - 0.5) * worldH;
  target.w = (rect.width / vw) * worldW;
  target.h = (rect.height / vh) * worldH;
  target.size = Math.min(target.w, target.h);
  target.onScreen = rect.bottom > -vh * 0.25 && rect.top < vh * 1.25;
}

/** Runs first every frame: measures sections and anchors into `layout`. */
export default function LayoutTracker() {
  const cache = useRef({ sections: {}, anchors: {}, process: [] });

  useFrame((state) => {
    const elements = cache.current;
    layout.vw = state.size.width;
    layout.vh = state.size.height;
    layout.innerH = window.innerHeight || state.size.height;
    layout.worldH = VISIBLE_HEIGHT;
    layout.worldW = VISIBLE_HEIGHT * (state.size.width / state.size.height);
    layout.scrollY = window.scrollY;
    const innerH = layout.innerH;

    for (const id of SCENE_SECTIONS) {
      let element = elements.sections[id];
      if (!element || !element.isConnected) element = elements.sections[id] = document.getElementById(id);
      const entry = layout.sections[id] ?? (layout.sections[id] = {});
      if (!element) {
        entry.exists = false;
        entry.visible = false;
        entry.enter = 0;
        entry.progress = 0;
        continue;
      }
      const rect = element.getBoundingClientRect();
      entry.exists = true;
      entry.top = rect.top;
      entry.height = rect.height;
      entry.enter = clamp01((innerH - rect.top) / innerH);
      entry.progress = clamp01((innerH - rect.top) / (rect.height + innerH));
      entry.visible = rect.bottom > -innerH * 0.2 && rect.top < innerH * 1.2;
    }

    for (const name of SCENE_ANCHORS) {
      let element = elements.anchors[name];
      if (!element || !element.isConnected) {
        element = elements.anchors[name] = document.querySelector(`[data-scene-anchor="${name}"]`);
      }
      const entry = layout.anchors[name] ?? (layout.anchors[name] = {});
      if (!element) {
        entry.visible = false;
        continue;
      }
      toWorld(element.getBoundingClientRect(), entry);
    }

    if (elements.process.length === 0 || !elements.process[0].isConnected) {
      elements.process = Array.from(document.querySelectorAll("[data-scene-anchor^='process-']"));
    }
    elements.process.forEach((element, index) => {
      const entry = layout.process[index] ?? (layout.process[index] = {});
      toWorld(element.getBoundingClientRect(), entry);
    });
    layout.process.length = elements.process.length;
  }, -2);

  return null;
}
