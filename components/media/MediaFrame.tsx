import Image from 'next/image';

export type FrameProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  location?: string;
  video?: boolean;
  poster?: string;
  priority?: boolean;
  sizes?: string;
};

export function MediaFrame({ src, alt, width, height, caption, location, video, poster, priority, sizes }: FrameProps) {
  return (
    <figure className="my-6">
      <div className="overflow-hidden border border-hairline" data-reveal={priority ? undefined : 'wipe'}>
        {video ? (
          <video
            src={src}
            poster={poster}
            width={width}
            height={height}
            controls
            muted
            playsInline
            preload={poster ? 'none' : 'metadata'}
            aria-label={alt}
            className="block h-auto w-full"
          />
        ) : (
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            priority={priority}
            sizes={sizes ?? '(min-width: 1560px) 1400px, 90vw'}
            className="block h-auto w-full"
          />
        )}
      </div>
      {(caption || location) && (
        <figcaption className="mono-meta mt-2 text-muted">
          {caption}
          {caption && location ? ' — ' : ''}
          {location}
        </figcaption>
      )}
    </figure>
  );
}
