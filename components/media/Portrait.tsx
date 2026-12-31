const variants = {
  full: { name: 'portrait', widths: [480, 960], width: 960, height: 1200 },
  close: { name: 'portrait-close', widths: [480, 944], width: 944, height: 1180 },
};

export function Portrait({ variant = 'full', sizes }: { variant?: keyof typeof variants; sizes: string }) {
  const v = variants[variant];
  const set = (ext: string) => v.widths.map((w) => `/media/portrait/${v.name}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={`/media/portrait/${v.name}-${v.widths[0]}.webp`}
        alt="Anjal Gajurel in a graduation cap and gown beside a bulldog statue at Mississippi State University"
        width={v.width}
        height={v.height}
        loading="lazy"
        className="block h-auto w-full"
      />
    </picture>
  );
}
