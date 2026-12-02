import type { AuroraTimings } from "./background-tokens";

const float = (value: number) =>
  Number.isInteger(value) ? value.toFixed(1) : String(value);

export const AURORA_VERTEX_SHADER = `#version 300 es
void main() {
  // Single oversized triangle covering the viewport, no buffers needed
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

/**
 * Every moving term is a function of `uTime / period` built from integer
 * harmonics and orbits through the noise field, so each layer loops seamlessly
 * with its own period. Layers use different periods and phases, so they never
 * move in sync.
 */
export const createAuroraFragmentShader = (
  timings: AuroraTimings,
) => `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uBase2;
uniform vec3 uDeep;
uniform vec3 uCyan;
uniform vec3 uBlue;
uniform vec3 uViolet;
uniform vec3 uPurple;
uniform vec3 uHighlight;
uniform vec4 uOpacity;
uniform vec3 uBreath;
out vec4 outColor;

const float TAU = 6.2831853;
const float PRIMARY = ${float(timings.primary)};
const float SECONDARY = ${float(timings.secondary)};
const float DISTANT_A = ${float(timings.distantA)};
const float DISTANT_B = ${float(timings.distantB)};

float gAspect;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Closed circular path through the noise field: deforms shapes, loops seamlessly
vec2 orbit(float period, float phase) {
  float a = TAU * uTime / period + phase;
  return vec2(cos(a), sin(a));
}

// Screen position (0..1, origin bottom-left) in height-normalised units
vec2 place(float x, float y) {
  return (vec2(x, y) - 0.5) * vec2(gAspect, 1.0);
}

struct Ribbon {
  float halo;
  float core;
  float tone;
};

Ribbon ribbon(
  vec2 p, vec2 origin, float angle, float len, float bend,
  float freq, float width, float period, float phase
) {
  float a = TAU * uTime / period + phase;
  vec2 drift = vec2(cos(a), sin(a * 2.0 + phase)) * vec2(0.06, 0.035);
  float ang = angle + 0.12 * sin(a + phase * 1.7);
  float c = cos(ang);
  float s = sin(ang);
  vec2 d0 = p - (origin + drift);
  vec2 q = vec2(c * d0.x + s * d0.y, c * d0.y - s * d0.x);
  vec2 n = orbit(period, phase) * 1.4;

  // Centre line: slow travelling wave whose amplitude breathes, plus noise warps
  float swell = 0.75 + 0.25 * sin(a * 2.0 + phase * 2.3);
  float curve = bend * swell * sin(q.x * freq + a + phase);
  curve += bend * 1.1 * (vnoise(vec2(q.x * 1.2 + phase * 3.0, phase) + n) - 0.5);
  curve += bend * 0.35 * (vnoise(vec2(q.x * 3.4 - phase, phase * 2.0) - n.yx) - 0.5);

  float dd = q.y - curve;
  float thickness = width * (0.6 + 0.9 * vnoise(vec2(q.x * 1.6 + 11.0 + phase, phase * 5.0) + n * 0.6));
  float up = step(0.0, dd);

  // Narrow bright core, wide diffuse halo; softer on the upper side like a curtain
  float x = dd / (thickness * mix(1.0, 1.8, up));
  float core = exp(-x * x * 1.4);
  float halo = exp(-abs(dd) / (thickness * mix(5.0, 9.0, up)));

  float env = smoothstep(-len, -len * 0.3, q.x) * smoothstep(len, len * 0.3, q.x);
  float rays = 0.7 + 0.3 * vnoise(vec2(q.x * 8.0, dd * 6.0 + phase) + n * 2.0);
  float tone = clamp(
    0.5 + q.x / (2.0 * len) + 0.5 * (vnoise(vec2(q.x * 0.9 + 5.0, phase * 1.3) + n) - 0.5),
    0.0, 1.0
  );

  return Ribbon(halo * env, core * env * rays, tone);
}

float blob(vec2 p, vec2 center, vec2 radius, float period, float phase) {
  float a = TAU * uTime / period + phase;
  vec2 c = center + vec2(cos(a), sin(a + 1.9)) * vec2(0.07, 0.05);
  vec2 d = (p - c) / (radius * (1.0 + 0.08 * sin(2.0 * a + phase)));
  float wobble = vnoise(d * 1.5 + orbit(period, phase) * 1.2);
  float r = clamp(length(d) * (0.85 + 0.3 * wobble), 0.0, 1.0);
  return 1.0 - smoothstep(0.0, 1.0, r);
}

void addRibbon(
  inout vec3 col, Ribbon r, vec3 colorA, vec3 colorB,
  float opacityA, float opacityB, float strength, float light
) {
  vec3 tint = mix(colorA, colorB, r.tone);
  float opacity = mix(opacityA, opacityB, r.tone);
  float haloGain = mix(1.9, 1.15, light);
  float coreGain = mix(3.4, 1.9, light);
  col = mix(col, tint, clamp(r.halo * opacity * haloGain * strength, 0.0, 0.85));
  vec3 hot = mix(tint, uHighlight, mix(0.45, 0.3, light));
  col = mix(col, hot, clamp(r.core * opacity * coreGain * strength, 0.0, 0.9));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  gAspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(gAspect, 1.0);
  float light = smoothstep(0.2, 0.6, dot(uBase, vec3(0.2126, 0.7152, 0.0722)));
  float e = length((uv - 0.5) * 2.0);

  // 1. Base environment
  vec3 col = mix(uBase, uBase2, smoothstep(0.1, 0.95, 1.0 - uv.y));
  col = mix(col, uDeep, 0.55 * smoothstep(0.55, 1.45, e));

  // Brighter towards the viewport edges, calmer behind the content
  float edge = mix(0.3, 1.0, smoothstep(0.35, 1.05, e));

  // 2. Distant atmospheric illumination
  float distant = uBreath.z * mix(0.6, 1.0, smoothstep(0.2, 0.9, e)) * 1.25;
  col = mix(col, uViolet, clamp(blob(p, place(0.15, 0.85), vec2(0.95, 0.75), DISTANT_A, 0.0) * uOpacity.z * distant, 0.0, 1.0));
  col = mix(col, uCyan, clamp(blob(p, place(0.85, 0.80), vec2(0.90, 0.70), DISTANT_B, 2.1) * uOpacity.x * distant, 0.0, 1.0));
  col = mix(col, uBlue, clamp(blob(p, place(0.85, 0.15), vec2(0.85, 0.65), DISTANT_A, 4.2) * uOpacity.y * distant, 0.0, 1.0));

  // 3. Aurora ribbons: secondary layer first (further back), then primary
  float second = uBreath.y * edge;
  float first = uBreath.x * edge;
  addRibbon(col, ribbon(p, place(0.14, 0.10), 0.30, 0.60, 0.06, 3.2, 0.012, SECONDARY, 3.3),
    uPurple, uCyan, uOpacity.w, uOpacity.x, second, light);
  addRibbon(col, ribbon(p, place(0.93, 0.30), 0.85, 0.55, 0.10, 2.2, 0.016, SECONDARY, 1.1),
    uBlue, uPurple, uOpacity.y, uOpacity.w, second, light);
  addRibbon(col, ribbon(p, place(0.02, 0.62), -1.25, 0.45, 0.07, 2.6, 0.013, SECONDARY, 5.2),
    uCyan, uViolet, uOpacity.x, uOpacity.z, second, light);
  addRibbon(col, ribbon(p, place(0.06, 0.36), -0.95, 0.55, 0.09, 2.4, 0.015, PRIMARY, 2.2),
    uViolet, uBlue, uOpacity.z, uOpacity.y, first, light);
  addRibbon(col, ribbon(p, place(0.90, 0.78), -0.38, 0.60, 0.08, 2.8, 0.012, PRIMARY, 4.1),
    uCyan, uViolet, uOpacity.x, uOpacity.z, first, light);
  addRibbon(col, ribbon(p, place(0.10, 0.80), -0.62, 0.62, 0.07, 3.0, 0.011, PRIMARY, 0.0),
    uCyan, uBlue, uOpacity.x, uOpacity.y, first, light);

  // Hides banding in the dark gradients
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
