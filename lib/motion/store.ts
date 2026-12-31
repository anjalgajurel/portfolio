'use client';

import { useSyncExternalStore } from 'react';
import { resolveMotion, type MotionPreference } from './pure';

// Keys are duplicated in boot-script.ts.
const KEYS = {
  motion: 'aperture:motion',
  enable3d: 'aperture:enable3d',
  grain: 'aperture:grain',
  audio: 'aperture:audio',
} as const;
const PREFS_EVENT = 'prefs:change';

const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode or blocked storage: the choice lasts for this visit.
  }
}

const systemQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)');

function apply() {
  const root = document.documentElement;
  const stored = read(KEYS.motion) as MotionPreference;
  const motion = resolveMotion(stored, systemQuery().matches) ? 'full' : 'reduced';
  const enable3d = read(KEYS.enable3d) === '1';
  const changed = root.dataset.motion !== motion || (root.dataset.enable3d === 'true') !== enable3d;
  root.dataset.motion = motion;
  if (enable3d) root.dataset.enable3d = 'true';
  else delete root.dataset.enable3d;
  if (changed) window.dispatchEvent(new Event('motion:change'));
}

let initialised = false;
export function initMotionStore() {
  if (initialised) return apply();
  initialised = true;
  apply();
  systemQuery().addEventListener('change', apply);
  window.addEventListener('storage', () => {
    apply();
    window.dispatchEvent(new Event(PREFS_EVENT));
  });
}

export const isMotionEnabled = () => document.documentElement.dataset.motion !== 'reduced';

export function setMotionEnabled(on: boolean) {
  write(KEYS.motion, on ? 'full' : 'reduced');
  apply();
}

export function setEnable3D(on: boolean) {
  write(KEYS.enable3d, on ? '1' : '0');
  apply();
}

export const isGrainOn = () => read(KEYS.grain) !== '0';
export const isAudioOn = () => read(KEYS.audio) === '1';

export function setGrain(on: boolean) {
  write(KEYS.grain, on ? '1' : '0');
  window.dispatchEvent(new Event(PREFS_EVENT));
}

export function setAudioPreference(on: boolean) {
  write(KEYS.audio, on ? '1' : '0');
  window.dispatchEvent(new Event(PREFS_EVENT));
}

function subscribeTo(event: string) {
  return (callback: () => void) => {
    window.addEventListener(event, callback);
    return () => window.removeEventListener(event, callback);
  };
}
const subscribeMotion = subscribeTo('motion:change');
const subscribePrefs = subscribeTo(PREFS_EVENT);
const subscribeNever = () => () => {};

export function useMotionEnabled(): boolean {
  return useSyncExternalStore(subscribeMotion, isMotionEnabled, () => true);
}

export function useEnable3D(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => document.documentElement.dataset.enable3d === 'true',
    () => false,
  );
}

export const useGrain = () => useSyncExternalStore(subscribePrefs, isGrainOn, () => true);
export const useAudioOn = () => useSyncExternalStore(subscribePrefs, isAudioOn, () => false);
/** False during SSR and hydration: use it to hide controls that need JS. */
export const useHydrated = () => useSyncExternalStore(subscribeNever, () => true, () => false);
