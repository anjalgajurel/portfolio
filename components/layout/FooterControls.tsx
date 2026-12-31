'use client';

import {
  setEnable3D,
  setGrain,
  setMotionEnabled,
  useEnable3D,
  useGrain,
  useHydrated,
  useMotionEnabled,
} from '@/lib/motion/store';
import { AudioToggle } from './AudioToggle';
import { Toggle } from './Toggle';

export function FooterControls() {
  const hydrated = useHydrated();
  const motion = useMotionEnabled();
  const grain = useGrain();
  const enable3d = useEnable3D();
  if (!hydrated) return <div className="min-h-11" />; // these controls need JS

  return (
    <div role="group" aria-label="Display and sound settings" className="flex flex-wrap items-center gap-x-4">
      <AudioToggle />
      <Toggle label="Grain" on={grain} onToggle={() => setGrain(!grain)} />
      <Toggle label="Motion" on={motion} onToggle={() => setMotionEnabled(!motion)} />
      {!motion && <Toggle label="Enable 3D" on={enable3d} onToggle={() => setEnable3D(!enable3d)} />}
    </div>
  );
}
