'use client';

export function Toggle({
  label,
  on,
  onToggle,
  ...rest
}: {
  label: string;
  on: boolean;
  onToggle: () => void;
  'data-audio-toggle'?: boolean;
}) {
  return (
    <button type="button" aria-pressed={on} onClick={onToggle} className="tap mono-meta cursor-pointer gap-2" {...rest}>
      <span
        aria-hidden="true"
        className={`size-2 rounded-full border border-ink ${on ? 'bg-ink' : 'bg-transparent'}`}
      />
      {label}
    </button>
  );
}
