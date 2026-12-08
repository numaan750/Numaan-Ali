/**
 * Motion design tokens. Every animated component reads its timing from here
 * so the whole site keeps one rhythm.
 */
export const motionConfig = {
  ease: {
    out: "expo.out",
    outSoft: "power3.out",
    inOut: "power3.inOut",
    cinematic: "expo.inOut",
  },
  duration: {
    fast: 0.45,
    base: 0.85,
    slow: 1.2,
    slower: 1.6,
  },
  stagger: {
    tight: 0.05,
    base: 0.09,
    loose: 0.14,
  },
  reveal: {
    distance: 48,
    start: "top 86%",
  },
  intro: {
    /** Set to false to skip the cinematic intro entirely. */
    enabled: true,
    /** Minimum time (s, from navigation start) the intro stays on screen. */
    minDuration: 1.9,
    /** Maximum time (s) to wait for the 3D engine before continuing anyway. */
    maxWait: 3.6,
    /** Safety net (ms): reveal the page even if scripts never take control. */
    failsafe: 7000,
  },
  smoothScroll: {
    enabled: true,
    duration: 1.15,
    wheelMultiplier: 1,
    touchMultiplier: 1.35,
  },
  magnetic: {
    strength: 0.3,
    labelStrength: 0.14,
  },
  tilt: {
    maxRotate: 6,
  },
  cursor: {
    enabled: true,
    /** Hide the system cursor on desktop pointers (it stays in forced-colours mode and in form fields). */
    hideNative: true,
  },
};
