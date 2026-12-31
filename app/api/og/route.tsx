import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { site } from '@/content/site';

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const title = (query.get('title') || site.name).slice(0, 60);
  const discipline = (query.get('discipline') || site.role).slice(0, 60);
  // Satori cannot read WOFF2, so this is a TTF copy of the display face.
  const font = await readFile(join(process.cwd(), 'public/fonts/instrument-serif-400.ttf')).catch(() => null);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#f2efe6', color: '#0e0e0c', fontFamily: 'Display' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 34 }}>
          <span>{site.name}</span>
          <svg width="128" height="128" viewBox="-50 -50 100 100">
            <circle r="46" fill="#171714" stroke="#ff4b26" strokeWidth="4" />
            <polygon points="18,0 12.7,12.7 0,18 -12.7,12.7 -18,0 -12.7,-12.7 0,-18 12.7,-12.7" fill="#f2efe6" />
          </svg>
        </div>
        <div style={{ display: 'flex', fontSize: title.length > 24 ? 96 : 136, lineHeight: 0.95 }}>{title}</div>
        <div style={{ display: 'flex', fontSize: 32, borderTop: '1px solid #4a4842', paddingTop: 24, color: '#4a4842' }}>{discipline}</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(font && { fonts: [{ name: 'Display', data: font, weight: 400 as const, style: 'normal' as const }] }),
      headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
    },
  );
}
