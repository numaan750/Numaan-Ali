import { sceneConfig } from "@/config/scene";

/**
 * Per-frame layout shared by every 3D composition (module singleton — there
 * is one canvas). LayoutTracker refreshes it each frame from the DOM:
 * sections give scroll progress, [data-scene-anchor] boxes give world-space
 * rectangles, so the 3D objects follow the responsive HTML layout.
 */
export const layout = {
  vw: 1,
  vh: 1,
  innerH: 1,
  worldW: 1,
  worldH: 1,
  scrollY: 0,
  sections: {},
  anchors: {},
  process: [],
  /** Where the hero orb currently is (read by the skills universe). */
  orb: { x: 0, y: 0, scale: 1 },
};

export const SCENE_SECTIONS = ["home", "about", "skills", "projects", "experience", "process", "contact"];
export const SCENE_ANCHORS = ["hero"];

export const VISIBLE_HEIGHT = 2 * Math.tan((sceneConfig.camera.fov * Math.PI) / 360) * sceneConfig.camera.z;

export function section(id) {
  return layout.sections[id] ?? EMPTY_SECTION;
}

export function anchor(name) {
  return layout.anchors[name] ?? EMPTY_ANCHOR;
}

const EMPTY_SECTION = { exists: false, enter: 0, progress: 0, visible: false };
const EMPTY_ANCHOR = { visible: false, x: 0, y: 0, w: 0, h: 0, size: 0 };

/* ── Easing helpers ── */
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOutCubic = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(t)));
export const easeOutBack = (t) => {
  const x = clamp01(t);
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (current, target, lambda, delta) => lerp(current, target, 1 - Math.exp(-lambda * delta));

/** Colour palette read from the CSS design tokens (single source of truth). */
export function readPalette() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;
  return {
    bg: read("--bg", "#07090e"),
    bg2: read("--bg-2", "#0d111a"),
    fg: read("--fg", "#f4f6fa"),
    fg2: read("--fg-2", "#9aa4b5"),
    fg3: read("--fg-3", "#808a9b"),
    accent: read("--accent", "#8b7cff"),
    accent2: read("--accent-2", "#5fd6e8"),
    accent3: read("--accent-3", "#c9c0ff"),
    categories: sceneConfig.categoryTokens.map((token) => read(token, "#ffffff")),
  };
}
