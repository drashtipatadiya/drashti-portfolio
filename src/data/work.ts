/** Every fact here comes from drashtipatadiya.vercel.app. */
export interface Work {
  id: string; slug: string; side: 'left' | 'right'; hour: string; name: string; type: string; kind: string;
  before: string; after: string; mine: string; go: string; about: string; problem: string; outcome?: string; letter: string; tags: string[];
}
export const work: Work[] = [
  {
    id: 'ev', slug: 'ev-charging-station-finder', side: 'left', hour: 'late', name: 'EV Finder', type: 'Product design', tags: ['Product design', 'Mobile app'],
    kind: 'Mobile app for finding, booking and paying for a charge',
    before: 'Booking a charging slot means switching apps, calling ahead and guessing the price.',
    after: 'Stations, live availability, booking and payment, all in a single flow.',
    mine: 'Nobody should have to call ahead just to charge a car. So I put finding, booking and paying in one app.', go: 'Plug in',
    about: 'A mobile app designed to simplify EV charging through station discovery, charger availability, slot booking and payment.',
    problem: 'I didn’t want drivers hopping between apps, calling ahead and still guessing the price. Planning a stop should feel certain, even with a low battery.',
    outcome: 'So that’s what EV Finder does. Find a station, see what’s free, book a slot and pay, without leaving the app.',
    letter: 'Dear driver, I found you a charger, a slot and a way to pay, all in one place.',
  },
  {
    id: 'veloura', slug: 'veloura', side: 'right', hour: 'noon', name: 'Veloura', type: 'Product design', tags: ['Product design', 'Mobile app'],
    kind: 'Mobile app for booking beauty salons',
    before: 'Booking an appointment means social pages, phone calls and chasing prices.',
    after: 'Pick a salon, pick a time, done.',
    mine: 'Booking a haircut shouldn’t eat your lunch break. Pick a salon, pick a time, done.', go: 'Take a seat',
    about: 'A mobile salon booking app that helps people discover beauty services, compare salons and book appointments in a few simple steps.',
    problem: 'You scroll a salon’s page, message them, ask for prices, wait, then try to match a time. I wanted all of that to fit in a few taps.',
    letter: 'Dear you, your next appointment is three taps away. Pick a salon, pick a time, done.',
  },
  {
    id: 'craftresume', slug: 'resume-builder-web-design', side: 'left', hour: 'afternoon', name: 'Craftresume', type: 'Web design', tags: ['Web design', 'AI writing help'],
    kind: 'Website for building a resume, with AI suggestions',
    before: 'It’s hard to know how to structure your experience, what to show and which format to pick.',
    after: 'A calm place to turn a messy history into a clean one-pager.',
    mine: 'Writing about yourself is hard. I made a calm page for it, with AI to help find the words.', go: 'Start writing',
    about: 'A resume builder website with AI-powered suggestions that helps job seekers create clean, professional resumes quickly.',
    problem: 'What do I put first? Which skills count? Will it get past the ATS? I wanted a page that answers those one at a time, instead of all at once.',
    outcome: 'Craftresume walks you through the details, gives you a proper template and shows the page as you type. You leave with a resume you’re happy to send.',
    letter: 'Dear job seeker, here is a calm place to turn a messy history into a clean one-pager.',
  },
  {
    id: 'roast', slug: 'roast-coffee-branding', side: 'right', hour: 'golden', name: 'Roast', type: 'Brand design', tags: ['Brand identity', 'Packaging'],
    kind: 'Brand identity and packaging for coffee beans',
    before: 'Coffee brands tend to be traditional and very serious.',
    after: 'Meet the beans. They have faces, feelings and a very good pour-over.',
    mine: 'Coffee brands are so serious. Mine has beans with faces, feelings and a very good pour-over.', go: 'Meet the beans',
    about: 'A bold, playful coffee brand identity with expressive typography, a hand-drawn illustration world and packaging that gives everyday coffee more personality.',
    problem: 'I like coffee a lot, so I wanted a brand that feels as awake as you do after the first cup. Bright, a bit silly, and still serious about the roast.',
    letter: 'Dear coffee lover, meet the beans. They have faces, feelings and a very good pour-over.',
  },
];
export const byId = (id: string) => work.find((w) => w.id === id)!;
