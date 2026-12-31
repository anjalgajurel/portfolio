'use client';

import { useEffect, useRef } from 'react';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision mediump float;uniform vec2 r;uniform float t,s;
void main(){vec2 u=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);float a=atan(u.y,u.x),d=length(u);
float w=sin(d*7.-t*.6+s)+sin(a*4.+t*.3+s*2.)+sin((u.x+u.y)*3.+t*.4);
vec3 c=mix(vec3(.055,.055,.047),vec3(1.,.294,.149),smoothstep(-.4,1.8,w));
c=mix(c,vec3(.949,.937,.902),smoothstep(1.7,2.7,w));gl_FragColor=vec4(c,1.);}`;

// One live WebGL context at a time: the most visible tile wins.
const tiles = new Map<Element, { ratio: number; start: () => () => void }>();
let live: { el: Element; stop: () => void } | null = null;

function elect() {
  const reduced =
    document.documentElement.dataset.motion === 'reduced' ||
    (document.documentElement.dataset.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let best: Element | null = null;
  let ratio = 0;
  if (!reduced) {
    for (const [el, tile] of tiles) {
      if (tile.ratio > ratio) [best, ratio] = [el, tile.ratio];
    }
  }
  // Keep the current tile while it is just as visible.
  if (live && !reduced && (tiles.get(live.el)?.ratio ?? 0) >= ratio && ratio > 0) return;
  live?.stop();
  live = best ? { el: best, stop: tiles.get(best)!.start() } : null;
}

function run(host: HTMLElement, seed: number) {
  const canvas = document.createElement('canvas');
  canvas.className = 'absolute inset-0 h-full w-full';
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  const program = gl.createProgram()!;
  const shaders = ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const).map(([type, source]) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const r = gl.getUniformLocation(program, 'r');
  const t = gl.getUniformLocation(program, 't');
  gl.uniform1f(gl.getUniformLocation(program, 's'), seed);
  canvas.width = host.clientWidth;
  canvas.height = host.clientHeight;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(r, canvas.width, canvas.height);
  host.appendChild(canvas);
  let frame = requestAnimationFrame(function draw(time) {
    gl.uniform1f(t, time / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(draw);
  });
  return () => {
    cancelAnimationFrame(frame);
    shaders.forEach((s) => gl.deleteShader(s));
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  };
}

export function ShaderTile({ seed = 0, className = '' }: { seed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    tiles.set(el, { ratio: 0, start: () => run(el, seed) });
    const io = new IntersectionObserver(
      ([entry]) => {
        const tile = tiles.get(el);
        if (tile) tile.ratio = entry!.isIntersecting ? entry!.intersectionRatio : 0;
        elect();
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(el);
    window.addEventListener('motion:change', elect);
    return () => {
      io.disconnect();
      window.removeEventListener('motion:change', elect);
      tiles.delete(el);
      if (live?.el === el) {
        live.stop();
        live = null;
      }
      elect();
    };
  }, [seed]);

  // The SVG underneath is the still state: no JS, reduced motion, or another tile is live.
  return (
    <div ref={ref} aria-hidden="true" className={`relative overflow-hidden bg-ink-2 ${className}`}>
      <svg viewBox="-50 -50 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        {[10, 18, 26, 34, 42].map((radius, i) => (
          <circle key={radius} r={radius} fill="none" stroke={i === 2 ? '#ff4b26' : '#f7f4ec'} strokeOpacity={i === 2 ? 1 : 0.25} strokeWidth="0.4" />
        ))}
      </svg>
    </div>
  );
}
