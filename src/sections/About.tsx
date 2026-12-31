import { SplitLines, Wipe } from '@/components/motion';

export function About() {
  return (
    <section id="about" className="px-[5vw] py-32 md:py-48">
      <h2 className="sr-only">About</h2>
      <SplitLines
        text="I was born and raised in Nepal, studied computer science and mathematics at Mississippi State, and now write software for a living in Texas. On my own projects I care about two things: how an interface moves, and how quickly it arrives."
        className="max-w-[24ch] text-[clamp(1.75rem,4.2vw,4rem)] leading-[1.15] font-medium tracking-tight"
      />
      <div className="mt-20 grid gap-10 md:grid-cols-12 md:items-end">
        <Wipe className="aspect-[4/5] rounded-lg md:col-span-4 md:col-start-2">
          <img src="/media/portrait/portrait-960.webp" alt="Anjal in a graduation gown beside the bulldog statue at Mississippi State" loading="lazy" className="size-full object-cover" />
        </Wipe>
        <SplitLines
          text="Away from the screen it is football, anime, vegetarian cooking and the odd hike, with classical or jazz playing. If someone else can't follow my code or my interface without a guided tour, I haven't finished it."
          className="text-lg leading-relaxed text-muted md:col-span-4 md:col-start-8"
        />
      </div>
    </section>
  );
}
