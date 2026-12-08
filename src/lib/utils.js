/** Joins truthy class names. */
export function cn(...parts) {
  return parts.flat().filter(Boolean).join(" ");
}

export function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(from, to, t) {
  return from + (to - from) * t;
}

/** Hermite smoothstep between two edges. */
export function smoothstep(edge0, edge1, value) {
  const t = clamp((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** True for non-empty strings (after trimming). */
export function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function isExternalUrl(href) {
  return typeof href === "string" && /^https?:\/\//i.test(href);
}

/** Section hashes work from every route: "#about" → "/#about". */
export function toSiteHref(href) {
  if (typeof href !== "string" || href.length === 0) return "/";
  return href.startsWith("#") ? `/${href}` : href;
}

/** "01", "02" … */
export function formatIndex(index) {
  return String(index + 1).padStart(2, "0");
}

/** "https://www.example.com/path" → "example.com" */
export function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

const ACCENT_PATTERN = /\*([^*]+)\*/g;

/**
 * Splits heading copy into segments; words wrapped in *asterisks* are accents.
 * @param {string} text
 * @returns {{ text: string, accent: boolean }[]}
 */
export function parseAccent(text) {
  const segments = [];
  let cursor = 0;
  for (const match of text.matchAll(ACCENT_PATTERN)) {
    if (match.index > cursor) segments.push({ text: text.slice(cursor, match.index), accent: false });
    segments.push({ text: match[1], accent: true });
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), accent: false });
  return segments;
}

/** Removes accent markup: "beyond the *ordinary.*" → "beyond the ordinary." */
export function stripAccent(text) {
  return text.replace(ACCENT_PATTERN, "$1");
}

/**
 * Deterministic pseudo-random generator (mulberry32). Used for 3D layouts so
 * renders stay pure and every visit sees the same composition.
 */
export function createRandom(seed = 1) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
