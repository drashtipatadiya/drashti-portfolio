/** The four ready-made questions, with an answer written from the résumé and the pages. The AI answers first; these are used only when it can't be reached. */
import { site } from './site';
const s = site.services.map((x) => (/^Framer/.test(x) ? x : x.toLowerCase()));
export const ready: { q: string; a: string; go: string }[] = [
  { q: 'What can she do as a freelancer?', a: `Drashti takes on ${s.slice(0, -1).join(', ')} and ${s.at(-1)}. For price and timing, write to her about your project. She usually replies within a day or two.`, go: '/#contact' },
  { q: 'Can she join us full time?', a: 'Yes. She’s open to full-time roles and happy to relocate from India. For a start date, ask her directly.', go: '/#contact' },
  { q: 'What experience does she have?', a: 'One year, across healthcare, EV charging, e-commerce and music. She has worked with Logicwind, 10Turtle and S Rocks Music, on apps, websites, a brand identity and a design system with 40+ components.', go: '/resume' },
  { q: 'How do I hire her?', a: `Send her a letter from the contact section, or email ${site.email}. She usually replies within a day or two.`, go: '/#contact' },
];
