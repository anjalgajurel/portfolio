'use client';

import { useEffect, useRef, type MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import * as THREE from 'three';
import { createCloth, stepCloth, windAt, type Cloth, type Pointer } from './cloth';

export type Flag = { href: string; title: string; blurb: string; image: string; cloth: string; ink: string; focus?: number };

const TEX_W = 600;
const TEX_H = 900;
const NAME = ['Anjal', 'Gajurel'];

type Item = {
  cloth: Cloth;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  texture: THREE.CanvasTexture;
  ctx: CanvasRenderingContext2D;
  image: HTMLImageElement;
  reveal: number;
  drawn: number;
};

function paint(item: Item, flag: Flag, family: string) {
  const { ctx, image, reveal } = item;
  ctx.fillStyle = flag.cloth;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  ctx.fillStyle = flag.ink;
  ctx.textBaseline = 'alphabetic';
  let size = 118;
  do ctx.font = `800 ${size}px ${family}`;
  while (ctx.measureText(flag.title).width > TEX_W - 72 && --size > 40);
  ctx.fillText(flag.title, 36, 168);

  ctx.font = `500 34px ${family}`;
  let line = '';
  let y = 232;
  for (const word of flag.blurb.split(' ')) {
    if (line && ctx.measureText(`${line} ${word}`).width > TEX_W - 72) {
      ctx.fillText(line, 36, y);
      line = word;
      y += 42;
    } else line = line ? `${line} ${word}` : word;
  }
  ctx.fillText(line, 36, y);

  if (image.complete && image.naturalWidth) {
    // The picture sits in the lower half and takes over the whole flag on hover.
    const e = reveal * reveal * (3 - 2 * reveal);
    // At rest the whole picture fits the width, uncropped.
    const restH = Math.min(TEX_H - 376, ((TEX_W - 72) * image.naturalHeight) / image.naturalWidth);
    const x = 36 * (1 - e);
    const top = (TEX_H - 36 - restH) * (1 - e) + 40 * e;
    const w = TEX_W - x * 2;
    const h = restH * (1 - e) + (TEX_H - 40) * e;
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    const sw = w / scale;
    const sh = h / scale;
    ctx.drawImage(image, (image.naturalWidth - sw) * (flag.focus ?? 0.5), (image.naturalHeight - sh) * 0.15, sw, sh, x, top, w, h);
  }

  // Weave and sewn top hem, so it reads as cloth and not as a card.
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#000';
  for (let i = 0; i < TEX_H; i += 4) ctx.fillRect(0, i, TEX_W, 1);
  for (let i = 0; i < TEX_W; i += 4) ctx.fillRect(i, 0, 1, TEX_H);
  ctx.globalAlpha = 0.22;
  ctx.fillRect(0, 0, TEX_W, 34);
  ctx.globalAlpha = 1;
  item.drawn = reveal;
  item.texture.needsUpdate = true;
}

export function FlagsHero({ flags, fontClass, fontFamily }: { flags: Flag[]; fontClass: string; fontFamily: string }) {
  const root = useRef<HTMLDivElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const active = useRef(-1);
  const leaving = useRef<{ index: number; at: number } | null>(null);
  const redraw = useRef(() => {});
  const router = useRouter();

  useEffect(() => {
    const el = root.current!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.prepend(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 0, 1, 1, 4000);
    camera.position.z = 2000;
    const ropeMaterial = new THREE.LineBasicMaterial({ color: '#d9c9a3' });
    const letters = [...el.querySelectorAll<HTMLElement>('.letter')];
    const pointer: Pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0 };
    let ropes: { line: THREE.Line; y: number; sag: number }[] = [];
    let items: Item[] = [];
    let letterX: number[] = [];
    let width = 0;
    let height = 0;
    let time = 0;
    let last = performance.now();
    let frame = 0;

    const images = flags.map((f) => {
      const image = new Image();
      image.src = f.image;
      image.onload = () => {
        items.forEach((item, i) => paint(item, flags[i], fontFamily));
        if (still) draw();
      };
      return image;
    });

    const clear = () => {
      items.forEach((i) => {
        scene.remove(i.mesh);
        i.mesh.geometry.dispose();
        i.mesh.material.dispose();
        i.texture.dispose();
      });
      ropes.forEach((r) => {
        scene.remove(r.line);
        r.line.geometry.dispose();
      });
      items = [];
      ropes = [];
    };

    const ropeY = (rope: { y: number; sag: number }, x: number) => {
      const s = x / width;
      return rope.y + rope.sag * 4 * s * (1 - s) + (still ? 0 : Math.sin(time * 1.3 + s * 5) * 4);
    };

    const layout = () => {
      clear();
      width = el.clientWidth;
      height = el.clientHeight;
      renderer.setSize(width, height, false);
      camera.right = width;
      camera.bottom = height;
      camera.updateProjectionMatrix();

      const wide = width >= 900;
      const rows = wide ? [[0, 1, 2, 3, 4]] : [[0, 1, 2], [3, 4]];
      const w = wide ? Math.min(width * 0.178, (height * 0.6) / 1.5) : Math.min(width * 0.29, (height * 0.25) / 1.5);
      const h = w * 1.5;
      const gap = w * 0.08;
      rows.forEach((row, r) => {
        const rope = { y: height * (wide ? 0.06 : 0.04 + r * 0.3), sag: height * (wide ? 0.07 : 0.025) };
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 65 }, () => new THREE.Vector3())), ropeMaterial);
        scene.add(line);
        ropes.push({ ...rope, line });
        let x = (width - row.length * w - (row.length - 1) * gap) / 2;
        for (const index of row) {
          const cloth = createCloth(x, w, h, (px) => ropeY(rope, px));
          const geometry = new THREE.PlaneGeometry(w, h, cloth.cols - 1, cloth.rows - 1);
          geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cloth.pos.length).fill(1), 3));
          const canvas = document.createElement('canvas');
          canvas.width = TEX_W;
          canvas.height = TEX_H;
          const texture = new THREE.CanvasTexture(canvas);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
          // PlaneGeometry's UVs put the top of the texture on the first row, which is the pinned one.
          const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, vertexColors: true }));
          mesh.frustumCulled = false;
          scene.add(mesh);
          items[index] = { cloth, mesh, texture, ctx: canvas.getContext('2d')!, image: images[index], reveal: 0, drawn: -1 };
          paint(items[index], flags[index], fontFamily);
          const link = links.current[index]!;
          Object.assign(link.style, { left: `${x}px`, top: `${ropeY(rope, x + w / 2)}px`, width: `${w}px`, height: `${h}px` });
          x += w + gap;
        }
      });
      letterX = letters.map((l) => l.offsetLeft + l.offsetWidth / 2 + l.closest('h1')!.offsetLeft);
    };

    const draw = () => {
      ropes.forEach((rope) => {
        const p = rope.line.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) {
          const x = (i / (p.count - 1)) * width;
          p.setXYZ(i, x, ropeY(rope, x), 1);
        }
        p.needsUpdate = true;
      });
      items.forEach((item, i) => {
        const { geometry } = item.mesh;
        const position = geometry.attributes.position as THREE.BufferAttribute;
        (position.array as Float32Array).set(item.cloth.pos);
        if (leaving.current?.index === i) {
          const t = Math.min(1, (performance.now() - leaving.current.at) / 750);
          const e = 1 - (1 - t) ** 3;
          const { cols, rows } = item.cloth;
          for (let n = 0; n < position.count; n++) {
            const u = (n % cols) / (cols - 1);
            const v = Math.floor(n / cols) / (rows - 1);
            position.setXYZ(n, position.getX(n) * (1 - e) + u * width * e, position.getY(n) * (1 - e) + v * height * e, position.getZ(n) * (1 - e) + 500);
          }
          item.mesh.renderOrder = 10;
        }
        position.needsUpdate = true;
        geometry.computeVertexNormals();
        const normal = geometry.attributes.normal;
        const color = geometry.attributes.color as THREE.BufferAttribute;
        for (let n = 0; n < normal.count; n++) {
          const lit = Math.abs(normal.getX(n) * 0.45 + normal.getY(n) * 0.25 + normal.getZ(n) * 0.86);
          const shade = Math.min(1.08, 0.42 + lit * 0.68);
          color.setXYZ(n, shade, shade, shade);
        }
        color.needsUpdate = true;
      });
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      let dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      while (dt > 0.001) {
        const step = Math.min(dt, 1 / 60);
        time += step;
        items.forEach((item, i) => stepCloth(item.cloth, step, time, width, pointer, active.current === i, (x) => ropeY(ropes[width >= 900 || i < 3 ? 0 : 1], x)));
        dt -= step;
      }
      items.forEach((item, i) => {
        const target = active.current === i ? 1 : 0;
        item.reveal += Math.sign(target - item.reveal) * Math.min(Math.abs(target - item.reveal), 0.06);
        if (item.reveal !== item.drawn) paint(item, flags[i], fontFamily);
      });
      letters.forEach((letter, i) => {
        const gust = windAt(letterX[i], time, width).gust;
        letter.style.transform = `skewX(${-gust * 13}deg) translateY(${-gust * 0.035}em)`;
      });
      pointer.vx *= 0.86;
      pointer.vy *= 0.86;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      if (pointer.x > -1e3) {
        pointer.vx = event.clientX - pointer.x;
        pointer.vy = event.clientY - pointer.y;
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };

    redraw.current = () => {
      if (!still) return;
      items.forEach((item, i) => {
        item.reveal = active.current === i ? 1 : 0;
        paint(item, flags[i], fontFamily);
      });
      draw();
    };

    let disposed = false;
    document.fonts.load(`800 100px ${fontFamily}`).finally(() => {
      if (disposed) return;
      layout();
      window.addEventListener('resize', layout);
      window.addEventListener('pointermove', move);
      if (still) draw();
      else frame = requestAnimationFrame(tick);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', move);
      clear();
      ropeMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      leaving.current = null;
    };
  }, [flags, fontFamily]);

  const hover = (index: number) => {
    active.current = index;
    redraw.current();
  };

  const open = (event: MouseEvent, index: number) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    leaving.current = { index, at: performance.now() };
    root.current!.classList.add('leaving');
    window.setTimeout(() => router.push(flags[index].href), 760);
  };

  return (
    <div id="flags" ref={root} className={fontClass}>
      <svg className="ridge" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#1b3466" d="M0 190 L150 120 L250 165 L420 50 L520 135 L600 105 L760 200 L930 70 L1010 110 L1090 40 L1220 170 L1330 125 L1440 180 V300 H0Z" />
        <path fill="#0f1d3d" d="M0 250 L190 200 L330 240 L540 170 L720 255 L900 205 L1100 260 L1280 190 L1440 235 V300 H0Z" />
      </svg>
      <nav aria-label="Projects">
        {flags.map((f, i) => (
          <a
            key={f.href}
            href={f.href}
            ref={(a) => {
              links.current[i] = a;
            }}
            onPointerEnter={() => hover(i)}
            onPointerLeave={() => hover(-1)}
            onFocus={() => hover(i)}
            onBlur={() => hover(-1)}
            onClick={(e) => open(e, i)}
          >
            <span>
              {f.title}: {f.blurb}
            </span>
          </a>
        ))}
      </nav>
      <h1 aria-label={NAME.join(' ')}>
        {NAME.map((word) => (
          <span key={word} className="word" aria-hidden="true">
            {[...word].map((letter, i) => (
              <span key={i} className="letter">
                {letter}
              </span>
            ))}
          </span>
        ))}
      </h1>
      <p className="intro">I build interfaces that move. Born in Nepal, working from Euless, Texas.</p>
    </div>
  );
}
