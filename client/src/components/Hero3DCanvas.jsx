import React, { useEffect, useRef } from 'react';

export default function Hero3DCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) {
      return start2DFallback(canvas);
    }

    const vs = `#version 300 es
      in vec2 aPos;
      void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

    const fs = `#version 300 es
      precision highp float;
      out vec4 fragColor;
      uniform float uTime;
      uniform vec2 uRes;
      uniform vec2 uMouse;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
      float sdOctahedron(vec3 p, float s) { p = abs(p); return (p.x + p.y + p.z - s) * 0.57735; }
      float sceneSDF(vec3 p) {
        float sphere = length(p) - (1.12 + sin(uTime * 1.1) * 0.03);
        vec3 q = p;
        q.xz *= rot(uTime * 0.35 + uMouse.x * 1.1);
        q.yz *= rot(uTime * 0.25 + uMouse.y * 0.8);
        float crystal = sdOctahedron(q, 1.38);
        float k = 0.26;
        float h = clamp(0.5 + 0.5 * (crystal - sphere) / k, 0.0, 1.0);
        return mix(crystal, sphere, h) - k * h * (1.0 - h);
      }
      vec3 calcNormal(vec3 p) {
        const float e = 0.0025;
        return normalize(vec3(
          sceneSDF(p + vec3(e, 0, 0)) - sceneSDF(p - vec3(e, 0, 0)),
          sceneSDF(p + vec3(0, e, 0)) - sceneSDF(p - vec3(0, e, 0)),
          sceneSDF(p + vec3(0, 0, e)) - sceneSDF(p - vec3(0, 0, e))
        ));
      }
      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
        vec3 ro = vec3(uMouse.x * 0.45, uMouse.y * 0.35, 3.25);
        vec3 rd = normalize(vec3(uv, -1.55));
        vec3 coral = vec3(1.0, 0.318, 0.247);
        vec3 orange = vec3(1.0, 0.502, 0.373);
        vec3 navy = vec3(0.031, 0.059, 0.125);
        float halo = exp(-length(uv) * 2.55) * 0.55;
        vec3 col = mix(coral, orange, 0.5 + 0.5 * sin(uv.x * 2.0 + uTime * 0.7)) * halo;
        float particles = 0.0;
        for (int i = 0; i < 18; i++) {
          float fi = float(i);
          float ang = fi * 3.883 + uTime * (0.16 + mod(fi, 4.0) * 0.05);
          float rad = 0.62 + 0.32 * sin(fi * 1.7 + uTime * 0.4);
          vec2 pPos = vec2(cos(ang) * rad, sin(ang * 1.15) * rad * 0.78);
          float d = length(uv - pPos);
          particles += 0.0022 / (d * d + 0.0018);
        }
        col += mix(orange, vec3(1.0, 0.92, 0.88), 0.35) * particles * 0.18;
        float alpha = clamp(halo * 0.85 + particles * 0.08, 0.0, 0.95);
        float t = 0.0;
        bool hit = false;
        for (int i = 0; i < 54; i++) {
          float d = sceneSDF(ro + rd * t);
          if (d < 0.002) { hit = true; break; }
          if (t > 6.0) break;
          t += d * 0.85;
        }
        if (hit) {
          vec3 pos = ro + rd * t;
          vec3 n = calcNormal(pos);
          vec3 viewDir = -rd;
          float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 2.75);
          vec3 refr = refract(rd, n, 0.76);
          float swirl = noise(refr.xy * 3.8 + vec2(uTime * 0.35, -uTime * 0.25));
          float swirl2 = noise(refr.zy * 5.2 - vec2(uTime * 0.28, uTime * 0.4));
          vec3 innerGlass = mix(navy * 1.6, coral * 0.9, smoothstep(0.32, 0.85, swirl)) + orange * pow(swirl2, 3.0) * 0.95;
          vec3 light1 = normalize(vec3(0.85, 0.9, 0.7));
          vec3 light2 = normalize(vec3(-0.9, -0.5, 0.6));
          float spec1 = pow(max(dot(reflect(-light1, n), viewDir), 0.0), 42.0);
          float spec2 = pow(max(dot(reflect(-light2, n), viewDir), 0.0), 18.0);
          vec3 rimColor = mix(coral, orange, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
          vec3 glassCol = innerGlass * (0.65 + 0.35 * max(dot(n, light1), 0.0)) + rimColor * fresnel * 1.45 + vec3(1.0, 0.94, 0.9) * spec1 * 1.35 + coral * spec2 * 0.65;
          col = mix(col, glassCol, 0.94);
          alpha = 1.0;
        }
        fragColor = vec4(col, alpha);
      }`;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };

    const vsShader = compile(gl.VERTEX_SHADER, vs);
    const fsShader = compile(gl.FRAGMENT_SHADER, fs);
    if (!vsShader || !fsShader) return start2DFallback(canvas);

    const prog = gl.createProgram();
    gl.attachShader(prog, vsShader);
    gl.attachShader(prog, fsShader);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return start2DFallback(canvas);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const start = performance.now();

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tx = ((e.clientX - r.left) / r.width - 0.5) * 1.4;
      ty = -((e.clientY - r.top) / r.height - 0.5) * 1.4;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(uTime, (performance.now() - start) * 0.001);
      gl.uniform2f(uRes, w, h);
      gl.uniform2f(uMouse, cx, cy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full block cursor-grab" aria-label="3D Glowing Glass Sphere" />;
}

function start2DFallback(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let raf = 0;
  const draw = () => {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, rect.width);
    canvas.height = Math.max(1, rect.height);
    const cx = canvas.width / 2, cy = canvas.height / 2, r = Math.min(cx, cy) * 0.62;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.35, 'rgba(255,128,95,0.5)');
    g.addColorStop(0.75, 'rgba(255,81,63,0.35)');
    g.addColorStop(1, 'rgba(17,27,48,0.9)');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}
