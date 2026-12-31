'use client';

// Lazy chunk: the only client entry to three.js and R3F. Import it dynamically.
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import gsap from 'gsap';
import { DirectionalLight, PerspectiveCamera } from 'three';
import { createIris } from '@/lib/three/buildIris';
import { VIEW, damp, pickAnchor, tiltToward, visibleArea } from '@/lib/three/geometry';
import { openAmount } from '@/lib/three/state';
import { createFrameMonitor, readMotion, type Tier } from '@/lib/three/tier';

type Props = { tier: Tier; onSlow: () => void; onFail: () => void };

const FOV = 24;

/** The canvas sits behind content, so an opaque section would hide it: keep the SVG there. */
function isCovered(el: HTMLElement) {
  for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
    const style = getComputedStyle(node);
    const parts = style.backgroundColor.match(/[\d.]+/g);
    const alpha = !parts ? 0 : parts.length < 4 ? 1 : Number(parts[3]);
    if (alpha > 0.5 || style.backgroundImage !== 'none') return true;
  }
  return false;
}

function Driver({ onSlow, onFail }: Omit<Props, 'tier'>) {
  const get = useThree((s) => s.get);

  useEffect(() => {
    const { gl, scene } = get();
    const camera = get().camera as PerspectiveCamera;
    let iris: ReturnType<typeof createIris>;
    try {
      gl.debug.onShaderError = () => queueMicrotask(onFail);
      iris = createIris(gl);
    } catch {
      onFail();
      return;
    }
    const rim = new DirectionalLight('#ffd9cc', 2.2);
    rim.position.set(1, 0.6, 0.35);
    scene.add(rim, iris.root);

    const covered = new WeakMap<HTMLElement, boolean>();
    const monitor = createFrameMonitor();
    const fine = matchMedia('(pointer: fine)').matches;
    const pointer = { x: 0, y: 0, seen: false };
    const at = { x: 0, y: 0, size: 0 };
    let anchor: HTMLElement | null = null;
    let cleared = false;
    let last = 0;

    const release = () => {
      anchor?.removeAttribute('data-three');
      anchor = null;
    };

    const tick = () => {
      const now = performance.now();
      const dt = last ? now - last : 1000 / 60;
      if (document.hidden) {
        last = 0;
        monitor.reset();
        return;
      }
      last = now;

      const { width: vw, height: vh } = get().size;
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-aperture]')).filter((el) => {
        let c = covered.get(el);
        if (c === undefined) covered.set(el, (c = isCovered(el)));
        return !c;
      });
      const rects = els.map((el) => el.getBoundingClientRect());
      const i = pickAnchor(rects, vw, vh);

      if (i < 0) {
        // Nothing on screen: clear once, then stop drawing.
        release();
        if (!cleared) {
          iris.root.visible = false;
          get().advance(now);
          cleared = true;
          monitor.reset();
        }
        return;
      }

      const el = els[i]!;
      const rect = rects[i]!;
      // Follow in document coordinates so scrolling never lags, only anchor changes ease.
      const tx = rect.left + rect.width / 2 + window.scrollX;
      const ty = rect.top + rect.height / 2 + window.scrollY;
      const ts = (Math.min(rect.width, rect.height) / (VIEW * 2)) * 100;
      const stillVisible =
        anchor?.isConnected && visibleArea(anchor.getBoundingClientRect(), vw, vh) > 0;
      const k = cleared || !stillVisible ? 1 : damp(0.12, dt);
      at.x += (tx - at.x) * k;
      at.y += (ty - at.y) * k;
      at.size += (ts - at.size) * k;
      cleared = false;

      const reduced = readMotion().reducedMotion;
      const x = at.x - window.scrollX;
      const y = at.y - window.scrollY;
      const distance = vh / 2 / Math.tan((FOV * Math.PI) / 360);
      if (camera.position.z !== distance || camera.aspect !== vw / vh) {
        camera.position.z = distance;
        camera.near = distance / 10;
        camera.far = distance * 3;
        camera.aspect = vw / vh;
        camera.updateProjectionMatrix();
      }

      iris.root.visible = true;
      // Pushed back so the ring face, not the blade plane, matches the anchor's size.
      iris.root.position.set(x - vw / 2, vh / 2 - y, -0.125 * at.size);
      iris.root.scale.setScalar(at.size);

      const tilt =
        fine && !reduced && pointer.seen ? tiltToward((pointer.x - x) / vw, (pointer.y - y) / vh) : { x: 0, y: 0 };
      const ease = reduced ? 1 : 1 - Math.exp(-dt / 130);
      iris.root.rotation.x += (tilt.x - iris.root.rotation.x) * ease;
      iris.root.rotation.y += (tilt.y - iris.root.rotation.y) * ease;

      const seconds = now / 1000;
      iris.setOpen(reduced ? 1 : openAmount(now));
      // Idle drift: 2 degrees at 0.15 Hz.
      iris.blades.rotation.z = reduced ? 0 : Math.sin(seconds * Math.PI * 2 * 0.15) * (Math.PI / 90);
      iris.setTime(reduced ? 0 : seconds);

      get().advance(now);

      if (el !== anchor) {
        release();
        anchor = el;
      }
      el.setAttribute('data-three', 'on');
      if (monitor.push(dt)) onSlow();
    };

    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.seen = true;
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      release();
      onFail();
    };
    const safeTick = () => {
      try {
        tick();
      } catch {
        release();
        onFail();
      }
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    gl.domElement.addEventListener('webglcontextlost', onLost);
    gsap.ticker.add(safeTick);
    return () => {
      gsap.ticker.remove(safeTick);
      window.removeEventListener('pointermove', onPointer);
      gl.domElement.removeEventListener('webglcontextlost', onLost);
      release();
      scene.remove(rim, iris.root);
      iris.dispose();
    };
  }, [get, onSlow, onFail]);

  return null;
}

export default function IrisScene({ tier, onSlow, onFail }: Props) {
  return (
    <Canvas
      frameloop="never"
      dpr={[1, tier === 'high' ? 2 : 1.5]}
      camera={{ fov: FOV }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
    >
      <Driver onSlow={onSlow} onFail={onFail} />
    </Canvas>
  );
}
