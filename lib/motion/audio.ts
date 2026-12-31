// Synthesised hum and tick. No files, no autoplay: the context is only created from a user gesture.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;

function ensure() {
  if (ctx) return;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  for (const [frequency, level] of [[55, 0.012], [110.4, 0.004]] as const) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.value = level;
    osc.connect(gain).connect(master);
    osc.start();
  }
}

function fade(to: number) {
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(to, now + 0.3);
}

/** Call from a click or key handler. */
export function startAudio() {
  enabled = true;
  try {
    ensure();
    void ctx!.resume();
    fade(1);
  } catch {
    enabled = false;
  }
}

export function stopAudio() {
  enabled = false;
  fade(0);
  window.setTimeout(() => {
    if (!enabled) void ctx?.suspend();
  }, 350);
}

export function tick() {
  if (!enabled || !ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = 1800;
  gain.gain.setValueAtTime(0.025, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

/** Ticks on control clicks, resumes a remembered "on" at the first gesture, sleeps with the tab. */
export function attachAudio(isRemembered: () => boolean): () => void {
  const onGesture = (e: Event) => {
    const control = e.target instanceof Element ? e.target.closest('a, button') : null;
    if (!enabled && isRemembered() && !control?.hasAttribute('data-audio-toggle')) startAudio();
    if (e.type === 'click' && control) tick();
  };
  const onVisibility = () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else if (enabled) void ctx.resume();
  };
  document.addEventListener('click', onGesture, true);
  document.addEventListener('keydown', onGesture, true);
  document.addEventListener('visibilitychange', onVisibility);
  return () => {
    document.removeEventListener('click', onGesture, true);
    document.removeEventListener('keydown', onGesture, true);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
