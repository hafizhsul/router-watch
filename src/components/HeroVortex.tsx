import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;
  uniform vec2 u_res;
  uniform float u_time;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);

    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);

    return mix(nxy0, nxy1, f.z);
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.03 + vec3(13.7, 7.3, 19.1);
      a *= 0.48;
    }
    return v;
  }

  float streakBand(vec2 p, float speed, float rFreq, float angScale, float spiralTwist, float phase) {
    float r = length(p);
    float a = atan(p.y, p.x);

    float rotA = a - speed * u_time + r * spiralTwist;
    vec2 circ = vec2(cos(rotA), sin(rotA)) * angScale;

    float wobble = (noise3(vec3(circ * 0.65, r * 2.2 + phase)) - 0.5) * 0.065;
    float rw = r + wobble;

    float n1 = fbm3(vec3(circ, rw * rFreq + phase));
    float n2 = noise3(vec3(circ * 1.45 + 4.1, rw * rFreq * 1.9 + phase * 1.7));

    float combined = n1 * 0.72 + n2 * 0.28;
    return smoothstep(0.32, 0.84, combined);
  }

  float ribbonArc(vec2 p, float targetR, float width, float speed, float startAngle, float arcSharpness) {
    float r = length(p);
    float a = atan(p.y, p.x);

    float dr = (r - targetR) + 0.018 * sin(a * 2.0 - speed * u_time * 0.8 + startAngle);
    float radialProfile = exp(-(dr * dr) / (width * width));

    float angWave = 0.5 + 0.5 * cos(a - startAngle - speed * u_time);
    float angularProfile = pow(angWave, arcSharpness);

    return radialProfile * angularProfile;
  }

  void main() {
    float minDim = min(u_res.x, u_res.y);
    float scale = max(minDim * 0.96, u_res.y * 0.96);
    vec2 p = (gl_FragCoord.xy - vec2(u_res.x * 0.5, u_res.y * 0.61)) / scale;
    p.x *= 0.94;

    float r = length(p);
    float a = atan(p.y, p.x);

    vec2 pMain = p;
    vec2 pInner = p - vec2(0.016, 0.014);
    vec2 pOuter = p - vec2(-0.020, -0.012);

    float ringInnerCut = smoothstep(0.12, 0.31, r);
    float ringOuterFade = 1.0 - smoothstep(0.42, 0.88, r);
    float ringEnvelope = ringInnerCut * ringOuterFade;

    float topCrest = pow(max(0.0, 0.5 + 0.5 * sin(a - 0.14)), 1.55);
    float rightSweep = pow(max(0.0, 0.5 + 0.5 * cos(a + 0.28)), 2.0);
    float leftSweep = pow(max(0.0, 0.5 + 0.5 * cos(a - 2.68)), 2.05);
    float bottomDip = 1.0 - 0.76 * pow(max(0.0, 0.5 - 0.5 * sin(a)), 2.25);

    float lightMap = (0.30 + 0.98 * topCrest + 0.70 * rightSweep + 0.45 * leftSweep) * bottomDip;

    float broadSwirl = streakBand(pMain, 0.18, 5.4, 1.05, 1.35, 1.2);
    float midStreaks = streakBand(pInner, 0.30, 12.2, 1.45, 2.05, 5.4);
    float fineFilaments = streakBand(pMain, 0.42, 24.0, 1.85, 2.75, 11.8);
    float outerHaze = streakBand(pOuter, -0.11, 7.8, 1.15, -1.1, 18.3);

    float r1 = ribbonArc(pInner, 0.335, 0.044, 0.24, 0.45, 1.35);
    float r2 = ribbonArc(pMain,  0.382, 0.028, 0.32, -0.22, 1.80);
    float r3 = ribbonArc(pInner, 0.285, 0.024, 0.38, 1.65, 2.10);
    float r4 = ribbonArc(pOuter, 0.460, 0.064, 0.15, 2.35, 1.45);
    float r5 = ribbonArc(pMain,  0.358, 0.012, 0.46, 0.92, 2.75);
    float r6 = ribbonArc(pOuter, 0.548, 0.052, 0.12, -1.15, 1.65);

    float baseBody = ringEnvelope * (0.26 + 0.60 * broadSwirl + 0.44 * midStreaks + 0.28 * fineFilaments);
    float ribbonEnergy = (r1 * 0.76 + r2 * 0.74 + r3 * 0.56 + r4 * 0.42 + r5 * 0.68 + r6 * 0.22);

    float outerRingMask = smoothstep(0.42, 0.58, r) * (1.0 - smoothstep(0.64, 0.92, r));
    float outerGlow = outerRingMask * (0.24 + 0.54 * outerHaze) * (0.35 + 0.65 * (leftSweep + rightSweep));

    float energy = (baseBody * 1.15 + ribbonEnergy * 0.92) * lightMap + outerGlow * 0.44;

    vec2 topHaloPos = p - vec2(0.02, 0.32);
    float topHalo = exp(-dot(topHaloPos, topHaloPos) * 8.2) * (0.50 + 0.22 * broadSwirl);
    energy += topHalo * 0.54;

    float centerEye = 1.0 - 0.80 * exp(-dot(p - vec2(0.0, -0.02), p - vec2(0.0, -0.02)) * 22.0);
    energy *= centerEye;

    float edgeVignette = 1.0 - smoothstep(0.66, 1.02, length(p * vec2(0.84, 1.02)));
    float bottomFade = smoothstep(0.03, 0.34, v_uv.y);
    energy *= edgeVignette * bottomFade;

    vec3 colObsidian = vec3(0.0, 0.0, 0.0);
    vec3 colCrimson  = vec3(0.38, 0.055, 0.004);
    vec3 colEmber    = vec3(0.90, 0.22, 0.015);
    vec3 colMolten   = vec3(1.0, 0.45, 0.08);
    vec3 colAmber    = vec3(1.0, 0.78, 0.44);

    float e = clamp(energy, 0.0, 1.60);
    vec3 color = mix(colObsidian, colCrimson, smoothstep(0.0, 0.25, e));
    color = mix(color, colEmber, smoothstep(0.19, 0.58, e));
    color = mix(color, colMolten, smoothstep(0.50, 0.96, e));
    color = mix(color, colAmber, smoothstep(0.95, 1.50, e));

    float warmTintMask = r2 * smoothstep(0.25, 0.75, rightSweep) * bottomFade;
    color += vec3(0.18, 0.10, 0.01) * warmTintMask * 0.48;

    color = color / (1.0 + color * 0.20);
    float dither = (hash31(vec3(gl_FragCoord.xy, fract(u_time))) - 0.5) / 255.0;
    color = clamp(color + dither, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function drawCanvas2DFallback(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  const cx = width * 0.5;
  const cy = height * 0.44;
  const baseR = Math.min(width * 0.42, height * 0.42);

  const glow = ctx.createRadialGradient(cx, cy - baseR * 0.1, baseR * 0.35, cx, cy, baseR * 1.45);
  glow.addColorStop(0, 'rgba(0, 0, 0, 0)');
  glow.addColorStop(0.45, 'rgba(255, 84, 16, 0.34)');
  glow.addColorStop(0.72, 'rgba(150, 26, 2, 0.16)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const arcs = [
    { r: 0.72, w: 34, speed: 0.22, offset: -1.7, span: 2.8, alpha: 0.42, color: '255, 92, 20' },
    { r: 0.80, w: 22, speed: 0.30, offset: -0.9, span: 2.3, alpha: 0.55, color: '255, 122, 38' },
    { r: 0.88, w: 12, speed: 0.36, offset: 0.2, span: 1.9, alpha: 0.48, color: '255, 168, 86' },
    { r: 0.96, w: 42, speed: 0.15, offset: 2.2, span: 2.6, alpha: 0.30, color: '210, 48, 6' },
    { r: 0.64, w: 16, speed: 0.42, offset: -2.4, span: 2.0, alpha: 0.38, color: '255, 108, 28' },
    { r: 1.12, w: 28, speed: -0.11, offset: 1.1, span: 3.1, alpha: 0.18, color: '170, 32, 4' },
  ];

  for (const arc of arcs) {
    const start = arc.offset + t * arc.speed;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${arc.color}, ${arc.alpha})`;
    ctx.lineWidth = arc.w;
    ctx.lineCap = 'round';
    ctx.filter = `blur(${Math.max(4, Math.round(arc.w * 0.45))}px)`;
    ctx.arc(cx, cy, baseR * arc.r, start, start + arc.span);
    ctx.stroke();
  }
  ctx.restore();
}

export function HeroVortex() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let isVisible = true;
    let startTime = performance.now();
    let elapsed = 0;

    const gl =
      (canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    let cleanupWebGL: (() => void) | null = null;
    let renderFrame: (timeSec: number) => void;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      const program = vs && fs ? gl.createProgram() : null;

      if (vs && fs && program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );

          const posLoc = gl.getAttribLocation(program, 'a_pos');
          const resLoc = gl.getUniformLocation(program, 'u_res');
          const timeLoc = gl.getUniformLocation(program, 'u_time');

          gl.useProgram(program);
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          renderFrame = (timeSec: number) => {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(resLoc, canvas.width, canvas.height);
            gl.uniform1f(timeLoc, timeSec);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          };

          cleanupWebGL = () => {
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
          };
        } else {
          gl.deleteProgram(program);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
          const ctx = canvas.getContext('2d');
          renderFrame = (timeSec: number) => {
            if (ctx) drawCanvas2DFallback(ctx, canvas.width, canvas.height, timeSec);
          };
        }
      } else {
        const ctx = canvas.getContext('2d');
        renderFrame = (timeSec: number) => {
          if (ctx) drawCanvas2DFallback(ctx, canvas.width, canvas.height, timeSec);
        };
      }
    } else {
      const ctx = canvas.getContext('2d');
      renderFrame = (timeSec: number) => {
        if (ctx) drawCanvas2DFallback(ctx, canvas.width, canvas.height, timeSec);
      };
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const nextW = Math.max(1, Math.round(rect.width * dpr));
      const nextH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      renderFrame(elapsed);
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      elapsed = (now - startTime) * 0.001;
      renderFrame(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion || rafId) return;
      startTime = performance.now() - elapsed * 1000;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else if (isVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (!prefersReducedMotion) {
      startLoop();
    }

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (cleanupWebGL) cleanupWebGL();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[840px] max-w-[1600px] overflow-hidden"
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 68% at 50% 38%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.72) 82%, #000000 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-52"
        style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, #000000 100%)',
        }}
      />
    </div>
  );
}
