import type { Discipline } from '@/lib/content';

export const disciplineLabel: Record<Discipline, string> = {
  design: 'Design',
  motion: 'Motion',
  graphics: 'Graphics',
  code: 'Code',
};

export const pad = (n: number) => String(n).padStart(2, '0');

// 60-90 words (home).
export const shortBio =
  "I'm Anjal, a creative developer in Euless, Texas. I was born and raised in Nepal, studied computer science with a minor in mathematics at Mississippi State, and now write software at Central Service Association. On my own projects I care about how an interface moves and how quickly it arrives. Away from the screen I'm usually watching football or anime, cooking something vegetarian, or out on a hike. Classical and jazz cover the rest.";

// About 300 words (/about).
export const longBio = [
  "I'm Anjal Gajurel, a creative developer based in Euless, Texas. I was born and raised in Nepal. I studied for an Associate of Science at Northlake College, then moved to Mississippi State University for a B.S. in Computer Science with a minor in Mathematics.",
  "While I was there I supported a web penetration testing course for CodePath.org and worked as a teaching assistant for data structures and algorithms. I like explaining a problem plainly before I try to solve it, and I try to hold my code and my interfaces to the same standard: someone else should be able to follow them without a guided tour.",
  "After graduating I worked at Teklane Solutions as a SailPoint developer, on identity management integrated with ServiceNow. Since 2023 I have been a software developer at Central Service Association, working on a Java and Play customer information system used by utility companies.",
  "This site is where the other side of my work lives: design, motion, graphics and the front-end engineering that holds them together. I like interfaces that are direct. Type does most of the work. Movement is there to show where something came from or what just changed, and it steps aside when you ask it to. Pages should read properly without JavaScript, work from a keyboard, and load quickly on an ordinary phone. Those are constraints I enjoy, because they force decisions instead of decoration.",
  "Away from the screen I follow football, watch a lot of movies and anime, and cook vegetarian food. I go hiking when I can. The soundtrack is usually classical or jazz.",
  "If you have something you want to make, or you just want to compare notes on type, shaders or what to cook tonight, send me an email.",
];

export const availabilityDate = { iso: '2026-12-31', label: '31 December 2026' };
