"use client";

import { useEffect, useRef } from "react";
import {
  PALETTE,
  readAuroraPalette,
  readAuroraTimings,
} from "./background-tokens";
import {
  AURORA_VERTEX_SHADER,
  createAuroraFragmentShader,
} from "./aurora-shader";

const FRAME_INTERVAL = 1000 / 30;
// Aurora is soft, so it renders well below the display resolution
const MAX_PIXELS = 900_000;
const STATIC_TIME = 17;
const STATIC_BREATH = 0.9;
const UNIFORMS = [
  "uRes",
  "uTime",
  "uBase",
  "uBase2",
  "uDeep",
  "uCyan",
  "uBlue",
  "uViolet",
  "uPurple",
  "uHighlight",
  "uOpacity",
  "uBreath",
] as const;

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

/**
 * Renders the base environment, distant atmosphere and Aurora ribbons in one
 * fragment shader. All animation state lives outside React, so nothing
 * re-renders per frame. When WebGL2 is unavailable the canvas stays hidden and
 * the static CSS fallback underneath remains visible.
 */
export function AuroraCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const timings = readAuroraTimings(canvas);
    const initial = readAuroraPalette(canvas);
    if (!initial) return;

    const fragmentSource = createAuroraFragmentShader(timings);
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let program: WebGLProgram | null = null;
    let uniforms: Partial<
      Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>
    > = {};
    let current = Float32Array.from(initial);
    let from = Float32Array.from(initial);
    let target = Float32Array.from(initial);
    let transitionStart = -1;
    let reduce = motionQuery.matches;
    let drawn = false;
    let raf = 0;
    let last = 0;
    let clock = 0;

    const setup = () => {
      const vertex = compile(gl, gl.VERTEX_SHADER, AURORA_VERTEX_SHADER);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
      const next = gl.createProgram();
      if (!vertex || !fragment || !next) return false;
      gl.attachShader(next, vertex);
      gl.attachShader(next, fragment);
      gl.linkProgram(next);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(next, gl.LINK_STATUS)) {
        gl.deleteProgram(next);
        return false;
      }
      program = next;
      uniforms = {};
      for (const name of UNIFORMS) {
        uniforms[name] = gl.getUniformLocation(next, name);
      }
      return true;
    };

    // Opacity multiplier 0.65 -> 1 -> 0.65, eased with the atmospheric curve
    const breathe = (offset: number) => {
      if (reduce) return STATIC_BREATH;
      const u = (((clock / timings.breathing + offset) % 1) + 1) % 1;
      return 0.65 + 0.35 * timings.ease(u < 0.5 ? u * 2 : 2 - u * 2);
    };

    const draw = () => {
      if (!program) return;
      const c = current;
      gl.useProgram(program);
      gl.uniform2f(uniforms.uRes ?? null, canvas.width, canvas.height);
      gl.uniform1f(uniforms.uTime ?? null, clock);
      gl.uniform3fv(
        uniforms.uBase ?? null,
        c.subarray(PALETTE.base, PALETTE.base + 3),
      );
      gl.uniform3fv(
        uniforms.uBase2 ?? null,
        c.subarray(PALETTE.base2, PALETTE.base2 + 3),
      );
      gl.uniform3fv(
        uniforms.uDeep ?? null,
        c.subarray(PALETTE.deep, PALETTE.deep + 3),
      );
      gl.uniform3fv(
        uniforms.uCyan ?? null,
        c.subarray(PALETTE.cyan, PALETTE.cyan + 3),
      );
      gl.uniform3fv(
        uniforms.uBlue ?? null,
        c.subarray(PALETTE.blue, PALETTE.blue + 3),
      );
      gl.uniform3fv(
        uniforms.uViolet ?? null,
        c.subarray(PALETTE.violet, PALETTE.violet + 3),
      );
      gl.uniform3fv(
        uniforms.uPurple ?? null,
        c.subarray(PALETTE.purple, PALETTE.purple + 3),
      );
      gl.uniform3fv(
        uniforms.uHighlight ?? null,
        c.subarray(PALETTE.highlight, PALETTE.highlight + 3),
      );
      gl.uniform4fv(
        uniforms.uOpacity ?? null,
        c.subarray(PALETTE.opacity, PALETTE.opacity + 4),
      );
      gl.uniform3f(
        uniforms.uBreath ?? null,
        breathe(0),
        breathe(1 / 3),
        breathe(2 / 3),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!drawn) {
        drawn = true;
        canvas.dataset.ready = "true";
      }
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    const frame = (now: number) => {
      raf = 0;
      if (document.hidden || reduce || !program) return;
      if (last && now - last < FRAME_INTERVAL - 2) {
        raf = requestAnimationFrame(frame);
        return;
      }
      // After a pause `last` is 0, so the clock resumes without a jump
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      clock = (clock + dt) % timings.wrap;

      if (transitionStart >= 0) {
        const progress = Math.min(
          1,
          Math.max(0, (now - transitionStart) / timings.theme),
        );
        const k = timings.ease(progress);
        for (let i = 0; i < PALETTE.size; i++) {
          current[i] = from[i] + (target[i] - from[i]) * k;
        }
        if (progress >= 1) transitionStart = -1;
      }

      draw();
      raf = requestAnimationFrame(frame);
    };

    const run = () => {
      stop();
      if (!program) return;
      if (reduce) {
        clock = STATIC_TIME;
        current = Float32Array.from(target);
        transitionStart = -1;
        draw();
      } else if (!document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(
        width <= 900 ? 0.75 : 0.5,
        Math.sqrt(MAX_PIXELS / (width * height)),
      );
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      if (w === canvas.width && h === canvas.height) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      // Resizing clears the canvas
      draw();
    };

    const retarget = () => {
      const next = readAuroraPalette(canvas);
      if (!next || next.every((value, i) => value === target[i])) return;
      target = next;
      if (!drawn || reduce) {
        current = Float32Array.from(next);
        transitionStart = -1;
        draw();
        return;
      }
      from = Float32Array.from(current);
      transitionStart = performance.now();
      if (!raf) run();
    };

    const onVisibility = () => run();
    const onMotion = () => {
      reduce = motionQuery.matches;
      run();
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      stop();
      program = null;
      drawn = false;
      canvas.dataset.ready = "false";
    };
    const onContextRestored = () => {
      if (!setup()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
      run();
    };

    if (!setup()) return;

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    // Theme switches toggle the class on <html>, which re-resolves the tokens
    const themeObserver = new MutationObserver(retarget);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotion);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    resize();
    draw();
    run();

    return () => {
      stop();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotion);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (program) gl.deleteProgram(program);
      canvas.dataset.ready = "false";
      if (!canvas.isConnected)
        gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-ready="false"
      className="absolute inset-0 block h-full w-full opacity-0 transition-opacity duration-[var(--ts-duration-extended)] ease-[var(--ts-ease-standard)] data-[ready=true]:opacity-100"
    />
  );
}
