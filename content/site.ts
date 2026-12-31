export const site = {
  name: 'Anjal Gajurel',
  role: 'Creative developer',
  url: 'https://anjalgajurel.com',
  email: 'hello@anjalgajurel.com',
  location: 'Euless, TX',
  timeZone: 'America/Chicago',
  availability: { state: 'available' as 'available' | 'booked' | 'unavailable', label: 'Open to collaboration' },
  socials: [
    { label: 'GitHub', href: 'https://github.com/anjalgajurel' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/anjal-gajurel-031888170/' },
  ],
  nav: [
    { label: 'Work', href: '/work' },
    { label: 'About', href: '/about' },
    { label: 'Play', href: '/play' },
    { label: 'Contact', href: '/contact' },
  ],
  // No calendar link exists yet; /contact hides it while empty.
  calendarUrl: '',
  cvPath: '/cv',
} as const;

export const timeline = [
  { year: '2023 — now', place: 'Central Service Association', line: 'Software developer on a Java and Play customer information system used by utility companies.' },
  { year: '2022 — 2023', place: 'Teklane Solutions', line: 'SailPoint developer: identity management, integrated with ServiceNow.' },
  { year: '2022', place: 'Mississippi State University', line: 'Teaching assistant for data structures and algorithms.' },
  { year: '2021', place: 'CodePath.org', line: 'Technical support for a web penetration testing course.' },
  { year: '2020 — 2022', place: 'Mississippi State University', line: 'B.S. Computer Science, minor in Mathematics.' },
  { year: '2018 — 2020', place: 'Northlake College', line: 'Associate of Science.' },
] as const;

export const personal = {
  origin: 'Born and raised in Nepal.',
  interests: ['football', 'movies', 'anime', 'cooking vegetarian food', 'hiking', 'classical and jazz'],
} as const;
