/* GLSL used by the scene. Every fragment shader ends with colorspace_fragment
   so colours match the CSS tokens on the sRGB canvas. */

const simplexNoise = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

/* ── Energy core: noise-displaced sphere with an iridescent fresnel ── */
export const energyCoreShader = {
  vertex: /* glsl */ `
    uniform float uTime;
    uniform float uAmp;
    varying vec3 vNormalV;
    varying vec3 vViewDir;
    varying float vNoise;
    ${simplexNoise}
    void main() {
      float n = snoise(normal * 1.6 + vec3(0.0, uTime * 0.22, uTime * 0.16));
      float n2 = snoise(normal * 3.4 - uTime * 0.28) * 0.35;
      vNoise = n + n2;
      vec3 displaced = position + normal * vNoise * uAmp;
      vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
      vNormalV = normalize(normalMatrix * normal);
      vViewDir = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragment: /* glsl */ `
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uColorC;
    uniform float uIntensity;
    uniform float uOpacity;
    varying vec3 vNormalV;
    varying vec3 vViewDir;
    varying float vNoise;
    void main() {
      float fres = pow(1.0 - clamp(dot(normalize(vNormalV), normalize(vViewDir)), 0.0, 1.0), 2.2);
      vec3 col = mix(uColorA, uColorB, smoothstep(-0.6, 0.8, vNoise));
      col = mix(col, uColorC, fres * 0.85);
      col *= uIntensity * (0.7 + fres * 1.1);
      gl_FragColor = vec4(col, uOpacity);
      #include <colorspace_fragment>
    }
  `,
};

/* ── Fresnel glass: cheap glass for shells, rims and shards ── */
export const fresnelGlassShader = {
  vertex: /* glsl */ `
    varying vec3 vNormalV;
    varying vec3 vViewDir;
    varying vec3 vLocal;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNormalV = normalize(normalMatrix * normal);
      vViewDir = normalize(-mv.xyz);
      vLocal = position;
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragment: /* glsl */ `
    uniform vec3 uRimA;
    uniform vec3 uRimB;
    uniform vec3 uTint;
    uniform float uOpacity;
    uniform float uBase;
    uniform float uSpecular;
    uniform float uPower;
    uniform float uTime;
    uniform float uHover;
    uniform float uSweep;
    varying vec3 vNormalV;
    varying vec3 vViewDir;
    varying vec3 vLocal;
    void main() {
      vec3 n = normalize(vNormalV);
      vec3 v = normalize(vViewDir);
      float ndv = clamp(dot(n, v), 0.0, 1.0);
      float fres = pow(1.0 - ndv, uPower);
      vec3 keyDir = normalize(vec3(-0.45, 0.7, 0.6));
      float spec = pow(max(dot(n, normalize(keyDir + v)), 0.0), 110.0) * 1.5;
      vec3 fillDir = normalize(vec3(0.65, -0.35, 0.5));
      spec += pow(max(dot(n, normalize(fillDir + v)), 0.0), 36.0) * 0.28;
      float band = 0.5 + 0.5 * sin(vLocal.y * 5.0 + uTime * 0.5 + fres * 4.0);
      float sweep = exp(-pow((vLocal.x + vLocal.y * 0.6) - uSweep, 2.0) * 9.0) * 0.6;
      vec3 rim = mix(uRimA, uRimB, band);
      vec3 col = uTint * uBase + rim * fres * (1.05 + uHover * 0.9) + vec3(spec * uSpecular + sweep * fres);
      float alpha = clamp(uBase + fres * 0.9 + spec * uSpecular + sweep * 0.25, 0.0, 1.0) * uOpacity;
      gl_FragColor = vec4(col, alpha);
      #include <colorspace_fragment>
    }
  `,
};

/* ── Point sprites: orb particles, ambient dust and path sparks ── */
export const particleShader = {
  vertex: /* glsl */ `
    uniform float uTime;
    uniform float uSize;
    uniform float uPixelRatio;
    uniform float uOpacity;
    uniform float uScroll;
    uniform float uWrap;
    attribute float aSeed;
    attribute float aScale;
    varying float vAlpha;
    varying float vSeed;
    void main() {
      vec3 p = position;
      float t = uTime * (0.12 + aSeed * 0.22) + aSeed * 30.0;
      p += vec3(sin(t), cos(t * 1.3), sin(t * 0.7)) * 0.045 * aScale;
      if (uWrap > 0.0) {
        p.y = mod(p.y + uScroll * (0.3 + aSeed * 0.7) + uWrap * 0.5, uWrap) - uWrap * 0.5;
      }
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = uSize * aScale * uPixelRatio / max(0.1, -mv.z);
      float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 50.0);
      vAlpha = twinkle * uOpacity;
      vSeed = aSeed;
    }
  `,
  fragment: /* glsl */ `
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uColorC;
    varying float vAlpha;
    varying float vSeed;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float a = pow(1.0 - d * 2.0, 1.7);
      vec3 col = vSeed < 0.62 ? uColorA : (vSeed < 0.86 ? uColorB : uColorC);
      gl_FragColor = vec4(col, a * vAlpha);
      #include <colorspace_fragment>
    }
  `,
};

/* ── Luminous data paths: pulses travelling along a tube ── */
export const dataPathShader = {
  vertex: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragment: /* glsl */ `
    uniform float uTime;
    uniform float uSpeed;
    uniform float uOffset;
    uniform float uRepeat;
    uniform float uOpacity;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      float x = fract(vUv.x * uRepeat - uTime * uSpeed + uOffset);
      float pulse = smoothstep(0.0, 0.1, x) * (1.0 - smoothstep(0.1, 0.32, x));
      float ends = smoothstep(0.0, 0.06, vUv.x) * (1.0 - smoothstep(0.94, 1.0, vUv.x));
      float alpha = (0.1 + pulse * 1.1) * ends * uOpacity;
      gl_FragColor = vec4(uColor * (0.7 + pulse * 1.8), alpha);
      #include <colorspace_fragment>
    }
  `,
};

/* ── Dashed orbital ring with a travelling highlight (torus UVs) ── */
export const dashedRingShader = {
  vertex: dataPathShader.vertex,
  fragment: /* glsl */ `
    uniform float uTime;
    uniform float uDashes;
    uniform float uOpacity;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      float dash = step(0.45, fract(vUv.x * uDashes));
      float s = fract(vUv.x - uTime * 0.06);
      float sweep = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.05, 0.22, s));
      float alpha = (dash * 0.32 + sweep * 0.95) * uOpacity;
      gl_FragColor = vec4(uColor * (1.0 + sweep * 1.6), alpha);
      #include <colorspace_fragment>
    }
  `,
};

/* ── Process pathway: drawn up to uProgress with a glowing head ── */
export const pathwayShader = {
  vertex: dataPathShader.vertex,
  fragment: /* glsl */ `
    uniform float uTime;
    uniform float uProgress;
    uniform float uOpacity;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec2 vUv;
    void main() {
      float drawn = 1.0 - smoothstep(uProgress - 0.002, uProgress + 0.002, vUv.x);
      float head = exp(-pow((vUv.x - uProgress) * 38.0, 2.0)) * step(0.001, uProgress);
      float flow = 0.5 + 0.5 * sin(vUv.x * 70.0 - uTime * 2.6);
      vec3 col = mix(uColorA, uColorB, vUv.x);
      float alpha = 0.07 * (1.0 - drawn) + drawn * (0.5 + 0.22 * flow) + head * 1.4;
      gl_FragColor = vec4(col * (1.0 + head * 2.2), alpha * uOpacity);
      #include <colorspace_fragment>
    }
  `,
};

/* ── Floating interface panes behind the project showcase ── */
export const paneShader = {
  vertex: dataPathShader.vertex,
  fragment: /* glsl */ `
    uniform float uTime;
    uniform float uOpacity;
    uniform float uSeed;
    uniform float uAspect;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec2 vUv;
    float sdRoundRect(vec2 p, vec2 b, float r) {
      vec2 q = abs(p) - b + r;
      return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    }
    void main() {
      vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
      float d = sdRoundRect(p, vec2(0.5 * uAspect, 0.5) - 0.01, 0.06);
      float inside = 1.0 - smoothstep(0.0, 0.006, d);
      float border = 1.0 - smoothstep(0.0, 0.008, abs(d));
      float bar = step(0.86, vUv.y) * inside;
      float rows = step(0.9, fract(vUv.y * 8.0 + uSeed)) * step(0.08, vUv.x) * step(vUv.x, 0.45 + 0.4 * fract(uSeed * 7.31)) * step(vUv.y, 0.8);
      float blocks = step(0.55, vUv.x) * step(vUv.x, 0.92) * step(0.14, vUv.y) * step(vUv.y, 0.62);
      float sweepPos = fract(uTime * 0.04 + uSeed);
      float sheen = exp(-pow((vUv.x + vUv.y * 0.5) - sweepPos * 2.4 + 0.4, 2.0) * 18.0);
      vec3 col = mix(uColorA, uColorB, vUv.y);
      float alpha = inside * (0.035 + bar * 0.05 + rows * 0.12 + blocks * 0.05 + sheen * 0.08) + border * 0.32;
      gl_FragColor = vec4(col, alpha * uOpacity);
      #include <colorspace_fragment>
    }
  `,
};

/* ── Soft radial glow (camera-facing disc) ── */
export const glowShader = {
  vertex: dataPathShader.vertex,
  fragment: /* glsl */ `
    uniform float uOpacity;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec2 vUv;
    void main() {
      float d = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
      float a = pow(1.0 - d, 2.6);
      gl_FragColor = vec4(mix(uColorA, uColorB, d), a * uOpacity);
      #include <colorspace_fragment>
    }
  `,
};

/* ── Lines with per-vertex alpha (constellation spokes) ── */
export const lineAlphaShader = {
  vertex: /* glsl */ `
    attribute float aAlpha;
    varying float vAlpha;
    void main() {
      vAlpha = aAlpha;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragment: /* glsl */ `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying float vAlpha;
    void main() {
      gl_FragColor = vec4(uColor, vAlpha * uOpacity);
      #include <colorspace_fragment>
    }
  `,
};
