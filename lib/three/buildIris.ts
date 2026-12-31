// Procedural meshes, materials and studio environment. Only reachable via the lazy scene chunk.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BLADES, RING_INNER, blade, bladePoint } from './geometry';

const ACROSS = 14;
const ALONG = 22;
const STEP_HEIGHT = 0.045;
const LIP = 0.011;

const srgb = (hex: string) => new THREE.Color(hex);

const height = (u: number, t: number) => STEP_HEIGHT * (1 - u) + 0.022 * Math.sin(Math.PI * u) - 0.04 * t * t;

/** One blade with fixed topology, so openAmount only rewrites positions. */
export function createBlade() {
  const uvs: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  const samples: [u: number, t: number, dz: number, lip: number][] = [];
  const body = srgb('#77756f');
  const edge = srgb('#d8d5cc');
  const accent = srgb('#ff4b26');

  // A strip of `n` segments between two sample functions.
  const strip = (
    cols: number,
    rows: number,
    at: (i: number, j: number) => [number, number, number, number],
    color: THREE.Color,
  ) => {
    const base = samples.length;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const s = at(i / cols, j / rows);
        samples.push(s);
        uvs.push(s[0], s[1]);
        colors.push(color.r, color.g, color.b);
      }
    }
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = base + j * (cols + 1) + i;
        const b = a + cols + 1;
        index.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
  };

  strip(ACROSS, ALONG, (u, t) => [u, t, 0, 0], body); // face
  strip(1, ALONG, (w, t) => [0, t, -w * STEP_HEIGHT, 0], edge); // raised seam wall
  strip(ACROSS, 1, (u, w) => [u, 0, -w * 0.05, 0], accent); // hole wall
  strip(ACROSS, 1, (u, w) => [u, 0, 0.003, w], accent); // accent lip
  strip(1, ALONG, (w, t) => [w * 0.025, t, 0.002, 0], edge); // chamfer highlight

  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(samples.length * 3), 3);
  geometry.setAttribute('position', position);
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);

  const update = (open: number) => {
    // Never exactly zero, which would leave degenerate normals at the centre.
    const shape = blade(Math.max(open, 0.004));
    const lipT = LIP / shape.a.len;
    samples.forEach(([u, t, dz, lip], i) => {
      const p = bladePoint(shape, u, t + lip * lipT);
      position.setXYZ(i, p[0], p[1], height(u, t) + dz);
    });
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  };
  update(1);
  return { geometry, update };
}

function paint(geometry: THREE.BufferGeometry, color: THREE.Color) {
  const n = geometry.getAttribute('position').count;
  const data = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(data, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(data, 3));
  return geometry;
}

export function createRing(segments = 96) {
  // (radius, z), outside to inside. Each segment is lathed alone to keep machined edges crisp.
  const profile: [number, number][] = [
    [1.0, -0.07],
    [1.0, 0.085],
    [0.965, 0.125],
    [0.875, 0.125],
    [0.865, 0.095],
    [0.85, 0.095],
    [0.84, 0.12],
    [0.815, 0.11],
    [0.79, 0.075],
    [RING_INNER, -0.02],
  ];
  const light = srgb('#cfccc3');
  const dark = srgb('#1b1b19');
  const parts: THREE.BufferGeometry[] = profile.slice(1).map((to, i) => {
    const from = profile[i]!;
    const lathe = new THREE.LatheGeometry([new THREE.Vector2(...from), new THREE.Vector2(...to)], segments);
    return paint(lathe.rotateX(Math.PI / 2), from[0] === 0.865 ? dark : light);
  });
  for (let i = 0; i < 60; i++) {
    const long = i % 5 === 0;
    const tick = new THREE.BoxGeometry(long ? 0.01 : 0.005, long ? 0.045 : 0.03, 0.006);
    tick.translate(0, long ? 0.9125 : 0.905, 0.127).rotateZ((i / 60) * Math.PI * 2);
    parts.push(paint(tick, dark));
  }
  const mark = new THREE.CircleGeometry(0.028, 3, -Math.PI / 2).translate(0, 0.965 - 0.018, 0.13);
  parts.push(paint(mark, srgb('#ff4b26')));
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}

export const createBevel = (segments = 96) =>
  new THREE.TorusGeometry(0.797, 0.022, 12, segments).translate(0, 0, 0.088);

export function createBevelMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uA: { value: srgb('#ff4b26') }, uB: { value: srgb('#22d3e6') }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec2 vPos;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = -mv.xyz;
        vPos = position.xy;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uA;
      uniform vec3 uB;
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec2 vPos;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vView);
        float ndv = clamp(dot(n, v), 0.0, 1.0);
        // Optical path grows toward grazing angles; the angle around the ring stands in for film thickness.
        float phase = (1.0 - ndv) * 5.0 + atan(vPos.y, vPos.x) + dot(n.xy, vec2(1.6, 1.1)) + uTime * 0.25;
        vec3 film = mix(uA, uB, smoothstep(0.1, 0.9, 0.5 + 0.5 * sin(phase)));
        float spec = pow(max(dot(n, normalize(vec3(-0.4, 0.6, 0.7))), 0.0), 40.0);
        gl_FragColor = vec4(film * (0.65 + 0.45 * ndv) + spec * 0.6, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Brushed-metal roughness streaks. `axis` is the uv direction across the grain. */
function brushed(axis: 'u' | 'v') {
  const size = 256;
  const data = new Uint8Array(size * 4);
  let seed = 7;
  for (let i = 0; i < size; i++) {
    seed = (seed * 16807) % 2147483647;
    const v = 238 + (seed % 18);
    data.set([v, v, v, 255], i * 4);
  }
  const texture = new THREE.DataTexture(data, axis === 'u' ? size : 1, axis === 'u' ? 1 : size);
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createMetal(envMap: THREE.Texture, axis: 'u' | 'v') {
  return new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 1,
    roughness: 0.38,
    roughnessMap: brushed(axis),
    // Anisotropy facets on the short lathed strips, so only the blades get it.
    anisotropy: axis === 'u' ? 0.2 : 0,
    clearcoat: 0.15,
    envMap,
    envMapIntensity: 1.2,
    side: THREE.DoubleSide,
  });
}

export function createShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0.7, 'rgba(14,14,12,0)');
  g.addColorStop(0.82, 'rgba(14,14,12,0.3)');
  g.addColorStop(1, 'rgba(14,14,12,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2).translate(0, -0.05, -0.1), material);
}

/** A small studio (graded room plus softboxes), prefiltered in place of an HDRI file. */
export function createEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const room = new THREE.SphereGeometry(10, 32, 16);
  const pos = room.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  const floor = srgb('#24221f');
  const sky = srgb('#d9d5ca');
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    c.lerpColors(floor, sky, THREE.MathUtils.smoothstep(pos.getY(i) / 10, -0.7, 0.8)).toArray(colors, i * 3);
  }
  room.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(room, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));

  const box = (w: number, h: number, at: [number, number, number], color: string, power: number) => {
    const material = new THREE.MeshBasicMaterial({ color: srgb(color).multiplyScalar(power), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  box(5, 3, [-4, 5, 6], '#ffffff', 3.2); // key
  box(1.2, 8, [7, 0, 3], '#ffe2d6', 2.2); // warm strip
  box(1.2, 8, [-8, -1, 1], '#d6eeff', 1.6); // cool strip
  box(9, 0.7, [0, -4, 7], '#ffffff', 0.9); // low bounce

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.03);
  pmrem.dispose();
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  return target;
}

export function createIris(renderer: THREE.WebGLRenderer) {
  const env = createEnvironment(renderer);
  const root = new THREE.Group();

  const bladeMesh = createBlade();
  const blades = new THREE.InstancedMesh(bladeMesh.geometry, createMetal(env.texture, 'u'), BLADES);
  const m = new THREE.Matrix4();
  for (let i = 0; i < BLADES; i++) blades.setMatrixAt(i, m.makeRotationZ((i / BLADES) * Math.PI * 2));
  blades.frustumCulled = false;

  const ring = new THREE.Mesh(createRing(), createMetal(env.texture, 'v'));
  const bevelMaterial = createBevelMaterial();
  const bevel = new THREE.Mesh(createBevel(), bevelMaterial);
  root.add(createShadow(), blades, ring, bevel);

  let shown = 1;
  return {
    root,
    blades,
    setOpen(open: number) {
      if (Math.abs(open - shown) < 0.0005) return;
      shown = open;
      bladeMesh.update(open);
    },
    setTime(seconds: number) {
      bevelMaterial.uniforms.uTime!.value = seconds;
    },
    dispose() {
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        const material = o.material as THREE.MeshPhysicalMaterial;
        material.roughnessMap?.dispose();
        material.map?.dispose();
        material.dispose();
      });
      blades.dispose();
      env.dispose();
    },
  };
}
