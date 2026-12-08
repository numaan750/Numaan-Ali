/**
 * WebGL configuration: camera, quality tiers and colour mapping.
 * Colours themselves come from the CSS tokens in src/app/globals.css.
 */
export const sceneConfig = {
  camera: { fov: 30, z: 12, near: 0.1, far: 80 },

  tiers: {
    high: {
      dpr: [1, 1.75],
      antialias: true,
      glass: "transmission",
      orbParticles: 900,
      dust: 650,
      pathway: true,
      panes: 6,
      interactive: true,
    },
    medium: {
      dpr: [1, 1.5],
      antialias: true,
      glass: "fresnel",
      orbParticles: 560,
      dust: 420,
      pathway: true,
      panes: 4,
      interactive: true,
    },
    low: {
      dpr: [1, 1.25],
      antialias: false,
      glass: "fresnel",
      orbParticles: 280,
      dust: 200,
      pathway: false,
      panes: 0,
      interactive: false,
    },
  },

  /** CSS custom properties used to colour skill categories (in category order). */
  categoryTokens: ["--accent", "--accent-2", "--accent-3", "--fg-2", "--fg"],
};

/** `?quality=low|medium|high` pins a tier (useful for testing on specific hardware). */
export function getForcedTier() {
  if (typeof window === "undefined") return null;
  const value = new URLSearchParams(window.location.search).get("quality");
  return value && value in sceneConfig.tiers ? value : null;
}

/** Pick a starting tier from coarse device signals; runtime monitoring can lower it later. */
export function detectQualityTier() {
  if (typeof window === "undefined") return "medium";
  const forced = getForcedTier();
  if (forced) return forced;
  const nav = window.navigator;
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory || 4;
  const saveData = Boolean(nav.connection && nav.connection.saveData);
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const width = window.innerWidth;

  if (saveData || memory <= 2 || cores <= 2) return "low";
  if (coarse && width < 768) return "low";
  if (coarse || width < 1024 || cores <= 4 || memory <= 4) return "medium";
  return "high";
}

/** True when the browser can create a WebGL context. */
export function isWebGLAvailable() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const ok = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}
