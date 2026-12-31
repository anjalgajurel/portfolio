'use client';

import { startAudio, stopAudio } from '@/lib/motion/audio';
import { setAudioPreference, useAudioOn } from '@/lib/motion/store';
import { Toggle } from './Toggle';

export function AudioToggle() {
  const on = useAudioOn();
  return (
    <Toggle
      label="Audio"
      on={on}
      data-audio-toggle
      onToggle={() => {
        setAudioPreference(!on);
        if (on) stopAudio();
        else startAudio();
      }}
    />
  );
}
