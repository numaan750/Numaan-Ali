import { useSyncExternalStore } from "react";

/**
 * Tiny external store shared by the intro, the hero, the HTML sections and the
 * WebGL scene. React components subscribe with `useExperience`; the 3D scene
 * reads `getExperienceState()` and `sceneSignals` inside its frame loop
 * without triggering React renders.
 */

const initialState = {
  /** "pending" → "playing" → "reveal" → "done" */
  introPhase: "pending",
  /** Real loading milestones shown by the intro: "pending" | "done" | "skipped" */
  steps: { interface: "pending", fonts: "pending", engine: "pending", scene: "pending" },
  /** "idle" | "loading" | "ready" | "unsupported" | "failed" */
  webgl: "idle",
  /** Quality tier picked for this device: "high" | "medium" | "low" | null */
  tier: null,
  /** Index into portfolio.skills of the technology being inspected. */
  activeSkill: 0,
  menuOpen: false,
};

let state = initialState;
const listeners = new Set();

export function getExperienceState() {
  return state;
}

export function setExperienceState(partial) {
  const next = typeof partial === "function" ? partial(state) : partial;
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export function setStep(name, status) {
  setExperienceState((current) =>
    current.steps[name] === status ? {} : { steps: { ...current.steps, [name]: status } },
  );
}

export function subscribeExperience(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Subscribe a component to a slice of the store. */
export function useExperience(selector) {
  return useSyncExternalStore(
    subscribeExperience,
    () => selector(state),
    () => selector(initialState),
  );
}

/**
 * Mutable per-frame values (no subscriptions). GSAP tweens these directly and
 * the WebGL scene reads them every frame.
 */
export const sceneSignals = {
  /** 0 → 1: hero composition reveal driven by the intro timeline. */
  heroReveal: 0,
  /** Normalised pointer position, -1 → 1. */
  pointerX: 0,
  pointerY: 0,
  /** Index of the technology hovered in the 3D universe, or -1. */
  hoveredSkill: -1,
  /** True while an overlay (mobile menu) covers the page. */
  paused: false,
};
