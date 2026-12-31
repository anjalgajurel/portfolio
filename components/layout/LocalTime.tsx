'use client';

import { useEffect, useState } from 'react';
import { site } from '@/content/site';
import { formatLocalTime } from '@/lib/motion/pure';

export function LocalTime() {
  const [time, setTime] = useState('--:--');
  useEffect(() => {
    const update = () => setTime(formatLocalTime(new Date(), site.timeZone));
    update();
    const id = window.setInterval(update, 10_000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time}</span>;
}
