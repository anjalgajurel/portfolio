import { MaskHeading, Magnetic } from '@/components/motion';
import { Shader, molten } from '@/components/Shader';
import { Button } from '@/components/ui/button';
import { EMAIL } from '@/lib/utils';

export function Cta() {
  return (
    <section className="px-3 md:px-5">
      <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden rounded-lg">
        <Shader fragment={molten} className="absolute inset-0 size-full" />
        <div className="glass relative m-4 max-w-5xl rounded-lg !bg-bg/55 px-6 py-14 text-center md:px-16">
          <MaskHeading className="mx-auto max-w-[14ch] text-[clamp(2.75rem,7vw,6.5rem)]">Got something that should move?</MaskHeading>
          <p className="mx-auto mt-6 max-w-md text-fg/80">I'm open to collaboration. Tell me what you're making and what it needs to do.</p>
          <div className="mt-9">
            <Magnetic>
              <Button asChild>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </Button>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
