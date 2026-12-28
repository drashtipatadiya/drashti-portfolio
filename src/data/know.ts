/** The assistant's knowledge base. Every line comes from the pages of this site or the résumé. Data files are reused, so a page and the assistant can't disagree. */
import { work } from './work'; import { impact } from './impact'; import { story, year, tools, skills, learned, school } from './me'; import { site } from './site'; import { mine } from './mine'; import { cv } from './cv';
export const pages = ['/', '/#work', '/about', '/resume', '/#contact', ...work.map((w) => `/works/${w.slug}`)];
const list = (l: string[]) => l.map((x) => `- ${x}`).join('\n');
/** what each case study shows beyond the short facts */
const deep: Record<string, string[]> = {
  ev: [
    'Personas: Rahul, 28, software engineer in Ahmedabad, drives a Tata Nexon EV daily; Anita, 54, vehicle operations manager in Surat, plans charging for a delivery fleet. Both get stuck on not knowing if a charger is free.',
    'Six pain points, each with an answer: finding stations (map-first home, search, filters, saved); is it free (every charger shows available, in use or offline, with counts); comparing (power, price and connector side by side); too many apps (find, reserve, charge and pay in one, with wallet and history); first-time owners (vehicle setup, connector step, guided scan and charge); surprises at the end (summary before payment, confirmation, easy cancellation).',
    'Flow: search, station details, reserve, choose vehicle, choose slot, payment, review, confirm, active charging, summary.',
    'When a station is full there are three ways on: see when it frees up, ask for a notification, or find another station.',
    'Decision: the wireframe asked how long to charge; the final screen removed that question.',
    'Decision: availability comes first, choosing your car filters connectors, and connectors are drawn as well as named.',
    'Screens start as grey wireframes so weak layout can’t hide behind colour. The flow went through usability testing; no test numbers are published.',
  ],
  veloura: [
    'Persona: Priya Sharma, 28, marketing manager in New York, who books salons between meetings.',
    'Her problems: no same-day availability, inconsistent quality, scattered receipts. Her wishes: quick reliable bookings, a preferred stylist, one place for beauty spending.',
    'Decision: services come before salons, because people know they want a haircut before they know where. Then a map with prices and ratings, then the salon page.',
    'Flow: welcome, sign up, home, explore, salon, service, professional, date and time, payment, confirmation, my bookings.',
  ],
  craftresume: [
    'Persona: Sneha, 26, marketing executive in Pune, unsure about ATS-friendly formatting and tired of tools with too many features.',
    'Flow in six steps: log in, home, templates, add details, preview, dashboard. The page updates while typing, and an AI writer suggests wording.',
  ],
  roast: [
    'Coffee branding, not an app: logo, a cast of illustrated bean characters, palette, three packs, pattern, stickers and loyalty cards.',
    'Decision: roast is told by colour (navy light, yellow medium, brown dark). The front introduces the bean, the back says how to brew it. Type: Bricolage Grotesque and DM Sans.',
  ],
};
const known = Object.entries(mine).filter(([, v]) => v.trim()), gaps = Object.entries(mine).filter(([, v]) => !v.trim()).map(([k]) => k);
export const sections: [string, string][] = [
  ['profile', list([`${site.name}, ${site.role.toLowerCase()} based in India.`, 'One year of professional experience, across music services, e-commerce, consumer brands, healthcare and EV charging.', 'Open to both full-time roles and freelance work, and happy to relocate.', `In Drashti’s own words: “${story[2]} ${story[4]} ${story[5]}”`])],
  ['services', list([`Can be hired, full time or freelance, for: ${site.services.join(', ')}.`, 'Work to point to: EV Finder and Veloura for apps, Craftresume for web, Roast for branding.', 'Motion design and Framer websites are offered services, but no case study on this site is about them, so say that if someone asks for examples. This website itself is full of motion.', 'Prices, hours per week and start dates are not confirmed.'])],
  ['experience', `${year.map((y) => `${y.with} (${y.what.toLowerCase()})\n${list(y.did)}`).join('\n')}\nTitles and dates on the résumé:\n${list(cv.jobs.map((j) => `${j.title}, ${j.at}, ${j.when}`))}`],
  ['projects', work.map((w) => { const m = impact[w.id]; return `${w.name} (${w.kind}). Page: /works/${w.slug}\n${list([...m.facts.map(([a, b]) => `${a}: ${b}`), `Problem: ${w.before}`, `Solution: ${w.after}`, ...(deep[w.id] ?? []), `Outcome of the design: ${m.text}`, `Not measured yet; what Drashti would measure next: ${m.watch.join('; ')}.`, `What stuck: ${m.stuck}`])}`; }).join('\n\n')],
  ['method', list(['Usual path: understand the people and what hurts them, personas, user flow, grey wireframes, visual design, then people try it.', 'Tries many quick versions of a screen before choosing one.', 'Agreeing on structure through early wireframes reduced revision rounds with 10Turtle clients.', 'EV Finder is the clearest example of research leading to decisions: each pain point is matched to a design answer.'])],
  ['fundamentals', list([`Skills listed on the résumé: ${skills.join(', ')}.`, 'Evidence of fundamentals in the work: grid and components (a 40+ component system on an 8pt grid), layout before colour (grey wireframes first), type and colour systems (Veloura, Craftresume, Roast), information architecture (service pages and navigation at S Rocks Music), accessibility (WCAG 2.1 AA is a listed skill).', 'Google UX Design Professional Certificate.'])],
  ['developers', list(['Developer handoff is a listed skill.', 'The S Rocks Music design system was made so engineers could build from it directly.', 'Studied computer applications and knows HTML and CSS. Not presented as a software developer.'])],
  ['business', list(['S Rocks Music: shortened the path from discovery to booking by restructuring service pages and navigation. No conversion number is published.', '10Turtle: adapted each direction to the brand’s audience and goals, on short sprints for several clients.', 'EV Finder covers a business user too, a fleet manager comparing cost and reliability.', 'Each case study names what should be measured next.'])],
  ['complex products', list(['S Rocks Music: four connected products (customer app, website, partner app, partner web), and a design system with 40+ components.', 'Logicwind clinic app: doctor, nutrition and exercise coaching joined in one guided patient journey, designed in about 80 hours.', 'EV Finder: live availability, booking, payment and charging in one flow.', 'The S Rocks Music and clinic work has no case study on this site; it is described on the résumé.'])],
  ['tools and AI', list([`Tools: ${tools.join(', ')}. The résumé also lists Claude Code and Figma Make.`, 'Figma comes first on the résumé. Course: Figma for UI/UX Design. The work that shows it: a design system with 40+ components, and the wireframes and screens in the case studies.', 'AI is used when it helps, for quick versions of a screen and prototyping, and not in every project. Drashti makes the design decisions and can work without it. Course: The AI Driven Product Designer.', 'This website was designed by Drashti and built with Claude.'])],
  ['education', list([`${school.degree}, ${school.at}, ${school.when}, CGPA ${school.cgpa}.`, ...learned.map(([a, b]) => `${a}, ${b}.`)])],
  ['honest limits', list(['One year of experience, so early in the career.', 'The published case studies show design outcomes, not results measured after launch.', 'Four case studies are public; the music and healthcare work is only summarised on the résumé.', 'HTML and CSS, not full software development.'])],
  ['contact', list([`Email: ${site.email}. A letter form is at the bottom of the home page (/#contact). Usually replies within a day or two.`, `Phone: ${site.phone} (on the résumé; give it only when someone asks for a phone number).`, ...Object.entries(site.links).map(([a, b]) => `${a}: ${b}`), 'The résumé page has a PDF download.'])],
  ['site pages', list(['/ home', '/#work all four projects', '/about story, work, tools and courses', '/resume résumé and PDF', '/#contact letter to Drashti'])],
  ...(known.length ? [['from Drashti directly', list(known.map(([k, v]) => `${k}: ${v.trim()}`))] as [string, string]] : []),
  ['not confirmed (never guess these)', list(gaps)],
];
export const know = sections.map(([n, t]) => `<${n.replace(/ \(.*/, '').replace(/ /g, '_')}>\n${t}\n</${n.replace(/ \(.*/, '').replace(/ /g, '_')}>`).join('\n\n');
