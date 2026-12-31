import { useEffect, useRef } from 'react';

const vertex = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

/** Full-bleed fragment shader. Pauses off screen and draws a single frame for reduced motion. */
export function Shader({ fragment, className }: { fragment: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, `precision highp float; uniform vec2 res; uniform vec2 mouse; uniform float time; ${fragment}`],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const res = gl.getUniformLocation(program, 'res');
    const time = gl.getUniformLocation(program, 'time');
    const mouse = gl.getUniformLocation(program, 'mouse');

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = { x: 0.5, y: 0.5 };
    const eased = { x: 0.5, y: 0.5 };
    let frame = 0;
    let visible = false;

    const draw = (now: number) => {
      eased.x += (target.x - eased.x) * 0.04;
      eased.y += (target.y - eased.y) * 0.04;
      gl.uniform2f(res, canvas.width, canvas.height);
      gl.uniform2f(mouse, eased.x, eased.y);
      gl.uniform1f(time, still ? 8 : now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !still) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      const scale = Math.min(devicePixelRatio, 1.5) * 0.75;
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (still) draw(0);
    };
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      target.x = (e.clientX - box.left) / box.width;
      target.y = 1 - (e.clientY - box.top) / box.height;
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      visible = entry.isIntersecting;
      if (visible) frame = requestAnimationFrame(draw);
    });
    seen.observe(canvas);
    addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      removeEventListener('pointermove', move);
    };
  }, [fragment]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}

// Hanging silk folds in marigold light; the cursor bends the wind.
export const silk = `
void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = uv * vec2(res.x / res.y, 1.0);
  float t = time * 0.32;
  float pull = exp(-6.0 * distance(uv, mouse));
  float sway = sin(p.y * 2.3 + t * 2.0) * 0.16 + sin(p.y * 5.1 - t * 3.1 + p.x) * 0.06 + pull * 0.22;
  float x = p.x + sway * (1.25 - uv.y);
  float fold = sin(x * 7.0 + sin(x * 3.1 + t) * 1.6) * 0.5 + 0.5;
  float fine = sin(x * 19.0 - t * 1.7 + p.y * 1.4) * 0.5 + 0.5;
  float light = pow(fold, 3.0) * 0.8 + pow(fine, 8.0) * 0.25;
  vec3 gold = vec3(0.96, 0.73, 0.07);
  vec3 ember = vec3(0.55, 0.16, 0.05);
  vec3 col = vec3(0.04) + mix(ember, gold, fold) * light * smoothstep(0.0, 1.1, uv.x * 0.8 + uv.y * 0.5);
  col += gold * pull * 0.12;
  gl_FragColor = vec4(col, 1.0);
}`;

// Slow domain-warped marigold for the closing call to action.
export const molten = `
void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = uv * vec2(res.x / res.y, 1.0) * 1.8;
  float t = time * 0.18;
  for (int i = 1; i < 5; i++) {
    float f = float(i);
    p += vec2(sin(p.y * f * 0.9 + t * f), cos(p.x * f * 0.8 - t)) / f * 0.55;
  }
  float a = sin(p.x + p.y) * 0.5 + 0.5;
  float b = cos(p.x - p.y * 1.3 + mouse.x * 2.0) * 0.5 + 0.5;
  vec3 col = mix(vec3(0.96, 0.73, 0.07), vec3(0.86, 0.24, 0.12), a);
  col = mix(col, vec3(0.05), smoothstep(0.35, 0.95, b));
  gl_FragColor = vec4(col, 1.0);
}`;
