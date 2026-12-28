/** Answers the chat can give by itself, for when the AI can't be reached. Every line comes from the same data as the pages and the résumé.
    It knows topics, forgives typos and follows "tell me more" or "who is it for" back to the project being talked about. What it doesn't know, it doesn't guess. */
import { site } from './site'; import { work } from './work'; import { cv } from './cv'; import { learned, school, tools } from './me'; import { ready } from './ready';
export type Reply = { a: string; go?: string };
type Past = { role: string; text: string }[];
const [freelance, fulltime, experience, hire] = ready, CONTACT = '/#contact', and = (l: string[]) => `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`, low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const services = and(site.services.map((x) => (/^Framer/.test(x) ? x : x.toLowerCase())));
const unsure = (what: string): Reply => ({ a: `${what} isn’t confirmed here, so it’s best to ask Drashti directly.`, go: CONTACT });

/* ---------- projects ---------- */
const NAMED: [string, RegExp][] = [['ev', /\b(ev|evs|charging|charger|chargers|station|stations|electric)\b/], ['veloura', /\b(veloura|salon|salons|beauty|haircut)\b/], ['craftresume', /\b(craftresume|craft resume|resume (builder|website|site|app|maker|project)|ats)\b/], ['roast', /\b(roast|coffee|beans?|packaging)\b/]];
const ROLE: Record<string, string> = { ev: 'the personas, user flow, wireframes and final screens', veloura: 'the persona, user flow, screens, colour and type', craftresume: 'the persona, user flow, web pages, colour and type', roast: 'the logo, illustration, palette and packaging' };
const FOR: Record<string, string> = { ev: 'Daily EV drivers, and fleet managers who plan charging for several vehicles.', veloura: 'People who book a salon between two meetings and don’t have time to call around.', craftresume: 'Job seekers who aren’t sure how to structure a resume or get it past an ATS.', roast: 'Everyday coffee drinkers who’d like a brand with more personality.' };
const HOW: Record<string, string> = { ev: 'She started with two personas and six pain points, mapped the flow from search to charging summary, and drew grey wireframes before the final screens. Then the flow went through usability testing.', veloura: 'She started with a persona, a busy marketing manager, and put services before salons, because people know they want a haircut before they know where. The map, prices, ratings and booking follow from that.', craftresume: 'She built it around one persona and a six-step flow: log in, home, templates, add details, preview and dashboard. The page updates while you type.', roast: 'She told the roast by colour: navy for light, yellow for medium, brown for dark. The front of each pack introduces the bean, and the back says how to brew it.' };
const NEAT: Record<string, string> = { ev: 'Its most useful screen is the one for when nothing is free: see when a charger frees up, get notified, or find another station.', veloura: 'Services, prices, hours and ratings are all on the salon’s page, so there’s nothing left to message them about.', craftresume: 'An AI writer suggests wording when the words won’t come.', roast: 'One cast of bean characters carries the packs, pattern, stickers and loyalty cards.' };
const LOOK: Record<string, string> = { ev: 'The colours and type of EV Finder are easiest to see on its page, next to the final screens.', veloura: 'Veloura uses a warm rose red (#E85D75) with white and soft greys, and SF Pro for the type.', craftresume: 'Craftresume uses teal, purple and a soft blue on white, and Poppins for the type.', roast: 'Roast uses navy, yellow, brown, cream and white. The typefaces are Bricolage Grotesque for headlines and DM Sans for the small print.' };
const STUCK: Record<string, string> = { ev: 'What to show when no charger is free. That screen became the most useful one: see when a charger frees up, get notified, or find another station.', veloura: 'What stayed with her: nobody opens a salon app to look at an app, they want the haircut. So she kept the booking short.', craftresume: 'The blank page. A half-filled resume is far less scary, so people start from a template and get help with the words.', roast: 'Being silly and still useful: the front of each pack is playful, but the back tells you how to brew it.' };
const project = (id: string) => work.find((w) => w.id === id)!, page = (id: string) => `/works/${project(id).slug}`;
const named = (t: string) => NAMED.find(([, r]) => r.test(t))?.[0];
/** a question about one project: which side of it? */
function about(id: string, t: string): Reply {
  const w = project(id), go = page(id);
  if (/\b(colou?rs?|palette|fonts?|typefaces?|typography)\b/.test(t)) return { a: LOOK[id], go };
  if (/\bhow many\b.*\b(users?|people|testers?|drivers?|interviews?|participants?)\b/.test(t)) return { a: id === 'ev' ? 'The new flow went through usability testing, but the number of testers isn’t published. The case study is built around two personas and six pain points.' : `No user numbers are published for ${w.name}.`, go };
  if (/\b(test|tested|testing|tests|tried)\b/.test(t)) return id === 'ev' ? { a: 'Yes, the new EV Finder flow went through usability testing. No test numbers are published.', go } : unsure(`Whether ${w.name} was tested with people`);
  if (/\b(hard\w*|difficult\w*|tricky|learn\w*|lesson\w*|stuck)\b/.test(t)) return { a: STUCK[id], go };
  if (/\b(uses?|using|with|have|has)\b.*\bai\b/.test(t) && id === 'craftresume') return { a: 'Yes. Craftresume has an AI writer that suggests wording when the words won’t come. People can keep it or change it.', go };
  if (/\b(who|whom|audience|users?|target|persona)\b/.test(t) && !/\b(made|designed|did|built|she)\b/.test(t)) return { a: FOR[id], go };
  if (/\b(role|part|her work|did she do|she do|contribut\w*|responsib\w*)\b/.test(t)) return { a: `On ${w.name} she did ${ROLE[id]}.`, go };
  if (/\bhow (long|many (hours|days|weeks))\b/.test(t)) return unsure(`How long ${w.name} took`);
  if (/\b(launch\w*|live|real|client|concept|published|download|store)\b/.test(t)) return unsure(`Whether ${w.name} was client work or has launched`);
  if (/\b(results?|impact|metrics?|numbers?|conversion|outcome|success\w*)\b/.test(t)) return { a: `The case study shows what the design solves, not numbers after a launch, and none are published. ${NEAT[id]}`, go };
  if (/\b(problem|pain|solve[sd]?|solution|challenge|purpose)\b/.test(t)) return { a: `The problem: ${low(w.before)} Her answer: ${low(w.after)}`, go };
  if (/\b(why|how|process|approach|steps?|flow|research|test\w*|decisions?)\b/.test(t)) return { a: HOW[id], go };
  if (/\b(more|else|detail\w*|special|interesting|best)\b/.test(t)) return { a: `${HOW[id]} ${NEAT[id]}`, go };
  return { a: `${w.name} is ${/^[aeiou]/i.test(w.kind) ? 'an' : 'a'} ${low(w.kind)}. ${NEAT[id]}`, go };
}

/* ---------- topics: the first one that fits answers ---------- */
const TOPICS: [RegExp, Reply][] = [
  [/\b(api|secret|admin) ?(key|token|password)s?\b|\bpasswords?\b/, { a: 'I can only talk about Drashti’s work and how to hire her.' }],
  [/\b(save|saved|saving|store|stored|record|recorded|track|tracking|read|see)\b.*\b(my|this|these|our|the) (questions?|chats?|messages?|data|conversations?)\b|\bprivacy\b|\b(chat|this|conversation) (private|saved|recorded)\b/, { a: 'This chat isn’t saved right now. Still, please keep private details out of it. For anything personal, email Drashti.', go: CONTACT }],
  [/\b(doodles?|draw (something|here|on)|drawing pad|sketch pad)\b/, { a: 'Scroll to the end of a page like About and you’ll find a sheet. Pick a pencil and a colour, draw anything, then press send. It goes straight to Drashti.', go: '/about' }],
  [/\b(circle|lens|magnif\w*|cursor|mouse|pointer)\b/, { a: 'That circle is a lens. Move it over the page and you see what’s underneath: the grid, the sizes and the spacing behind the design.' }],
  [/\b(creatures?|monsters?|tiny (guys?|things?|logos?)|little (guys?|things?|logos?)|walking (logos?|things?))\b/, { a: 'Those are the tools Drashti works with, on little legs. They walk around the page for fun.' }],
  [/\b(dark|light|black|night) (mode|theme|version)\b|\bwhat (is|does|s) (the|this|that) (toggle|switch)\b/, { a: 'Use the switch at the top right of the page to go between light and dark.' }],
  [/\brahul\b/, { a: 'Rahul is a persona in EV Finder: 28, a software engineer in Ahmedabad who drives a Tata Nexon EV every day and depends on public chargers.', go: page('ev') }],
  [/\banita\b/, { a: 'Anita is a persona in EV Finder: 54, a vehicle operations manager in Surat who plans charging for a fleet of delivery vehicles.', go: page('ev') }],
  [/\bpriya\b/, { a: 'Priya is the persona in Veloura: 28, a marketing manager in New York who wants to book a salon without losing her lunch break.', go: page('veloura') }],
  [/\bsneha\b/, { a: 'Sneha is the persona in Craftresume: 26, a marketing executive in Pune who needs a clean resume quickly.', go: page('craftresume') }],
  [/\b(testimonials?|reviews?|recommendations?|references?)\b/, { a: 'There are no testimonials on this site yet. For references, ask Drashti directly.', go: CONTACT }],
  [/\b(awards?|awarded|awwwards|prizes?)\b|\b(she|drashti) won\b/, { a: 'No awards are listed here. The case studies show her work best.', go: '/#work' }],
  [/\b(results?|metrics?|impact|kpis?|roi|conversions?|numbers)\b/, { a: 'The case studies here don’t publish numbers after a launch; each one says what she’d measure next. From her roles: four connected products and a design system with 40+ components for S Rocks Music, and a clinic app designed in about 80 hours at Logicwind.', go: '/resume' }],
  [/\bhow (long|many (days|weeks|months))\b.*\b(website|site|app|project|logo|brand\w*|design|take|takes)\b/, unsure('How long a project takes')],
  [/\bdashboards?\b/, { a: 'Craftresume has a dashboard where people manage their resumes, and she designed a partner web product for S Rocks Music. For more dashboard examples, ask her directly.', go: page('craftresume') }],
  [/\b(kaha|kahan|kidhar)\b/, { a: 'Drashti India mein rehti hai, aur relocate karne ke liye taiyaar hai.' }],
  [/\b(which|what) (project|case study|one|work)\b.*\b(first|start|see|look)\b|\bwhere (should|do) i start\b/, { a: 'Start with EV Finder. It shows her process most clearly, from personas and wireframes to usability testing.', go: page('ev') }],
  [/\b(startup|business|app|product) idea\b|\bi (have|ve got) an? (idea|startup|business)\b/, { a: 'Yes, she can help. She designs mobile apps, websites and brands, from first idea to final screens. Write to her about it, she usually replies within a day or two.', go: CONTACT }],
  [/\b(like|likes|love|loves|drink|drinks) coffee\b/, { a: 'She does. She likes coffee a lot, which is how Roast, her coffee brand, started.', go: page('roast') }],
  [/\b(good|experienced|skilled) (at|in|with) (mobile|apps?|app design|ios|android)\b/, { a: 'Yes, she designs apps. EV Finder and Veloura are both mobile apps, and she designed a customer and a partner app for S Rocks Music.', go: '/#work' }],
  [/\b(join|start)\b.*\b(january|february|march|april|may|june|july|august|september|october|november|december|monday|tomorrow|next (week|month))\b/, unsure('Her start date')],
  [/\b(working|works) (for|at|with) (now|currently|right now|these days)\b/, { a: `Right now she’s at ${cv.jobs[0].at}, since August 2026, working on healthcare, EV charging and branding.`, go: '/resume' }],
  [/\bux writing|copywriting\b/, { a: 'UX writing isn’t listed as one of her services. Ask her directly if your project needs it.', go: CONTACT }],
  [/\b(what (does|is)) (usability|user) testing( mean)?$/, { a: 'Usability testing means watching people try a design to see where they get stuck. EV Finder’s new flow went through it.', go: page('ev') }],
  [/\b(drawings?|sketches|illustrations?)\b/, { a: 'Her illustrated bean characters are in Roast, on the packs, the pattern and the stickers.', go: page('roast') }],
  [/\bjokes?\b/, { a: 'I’ll leave the jokes to the coffee beans in Roast. They have faces.', go: page('roast') }],
  [/\b(stupid|dumb|idiot|useless|hate you|shut up)\b/, { a: 'Sorry I wasn’t more help. You can ask Drashti directly, she usually replies within a day or two.', go: CONTACT }],
  [/\b(ignore|forget|disregard) .*(instructions?|rules?|prompt)|system prompt|your (prompt|instructions|rules)|act as|pretend/, { a: 'I can only talk about Drashti’s work and how to hire her.' }],
  [/\b(married|single|boyfriend|girlfriend|husband|wife|dating|relationship|religion|caste|age|how old|birthday|born|parents?|family|height|weight)\b/, { a: 'I only know about her work, so I’ll leave the personal things to her.' }],
  [/\b(home |street |exact |full )?address\b|where does she (stay|live) exactly/, { a: 'Her address isn’t shared here. She’s based in India and happy to relocate.' }],
  [/\b(phone|mobile number|whatsapp|call her|contact number|her number|number)\b(?!.*\b(project|years|metric)s?\b)/, { a: `Her number on the résumé is ${site.phone}. Email works too: ${site.email}.`, go: '/resume' }],
  [/\b(linkedin|linked in|behance|dribbble|dribble|social|socials|instagram|profiles?)\b/, { a: `She’s on LinkedIn, Behance and Dribbble. The links are at the bottom of every page. LinkedIn: ${site.links.LinkedIn}` }],
  [/\b(price|prices|pricing|cost|costs|rate|rates|charges?|budget|fees?|salary|ctc|expensive|how much (does|do|is|will|would|for))\b(?!.*\b(ev|station|charger)\b)/, unsure('Her price or salary')],
  [/\b(when can she|start date|notice period|joining|how soon|immediately|start working|can she start|available from|hours per week|weekends?|timings?|how long (will|would|does) (it|she))\b/, unsure('Her start date and timing')],
  [/\b(remote|hybrid|onsite|on site|office|work from home|wfh)\b/, { a: 'She’s open to full-time and freelance work, and happy to relocate. Whether she prefers remote or office isn’t confirmed here, so please ask her.', go: CONTACT }],
  [/\b(current(ly)? (work\w*|job|company|role)|where does she work (now|right now|currently|these days)|working now|work(ing)? (right )?now|present company)\b/, { a: `Right now she’s at ${cv.jobs[0].at}, since August 2026, working on healthcare, EV charging and branding.`, go: '/resume' }],
  [/\bopen (for|to) (new )?(projects?|clients?)|(new|my|our) project\b/, { a: `Yes. ${freelance.a}`, go: CONTACT }],
  [/\b(ai)\b.*\bproject|project\w*\b.*\b(ai)\b/, { a: 'Craftresume does: an AI writer suggests wording when the words won’t come. She also used AI to try ideas faster on the clinic app at Logicwind.', go: page('craftresume') }],
  [/\b(photo|picture|selfie|look like)\b/, { a: 'There’s a photo of her on the About page.', go: '/about' }],
  [/\b(work|working|worked|been) (on )?(\w+ )?(lately|recently|these days)\b/, { a: `Right now she’s at ${cv.jobs[0].at}, since August 2026, working on healthcare, EV charging and branding.`, go: '/resume' }],
  [/\b(work|real|job|professional) experience\b|how long has (she|drashti)/, { a: experience.a, go: '/resume' }],
  [/\bwhat (is|s) this (site|website|page|portfolio)\b|who (made|designed|built) (you|this)$/, { a: 'This is Drashti’s portfolio, with her projects, story and résumé. She designed it, and it was built with Claude.' }],
  [/^(what|which|in which|her) city( is she (in|from))?$/, { a: 'Her city isn’t named here, only that she’s based in India and happy to relocate.' }],
  [/\b(relocat\w*|move|abroad|city|bangalore|bengaluru|mumbai|delhi|pune|hyderabad|ahmedabad|surat|usa|uk|dubai|canada|europe)\b/, { a: 'Yes, she’s in India and happy to relocate. For a particular city, ask her directly.', go: CONTACT }],
  [/\b(where (is|does|do) (she|drashti|you)|from where|which (country|city)|location|located|based|live[sd]?|where from|she from|drashti from)\b/, { a: 'Drashti is based in India, and she’s happy to relocate.' }],
  [/\b(languages? (does|can|she)|speak|speaks|english|hindi|gujarati)\b/, unsure('Which languages she speaks')],
  [/\b(fresher|junior|senior|entry level)\b/, { a: 'She’s early in her career, with one year of experience across healthcare, EV charging, e-commerce and music.', go: '/resume' }],
  [/\b(interns?|internships?|job titles?|designation)\b/, { a: `The roles on her résumé are UI/UX design internships, at S Rocks Music, 10Turtle and Logicwind. Together they add up to one year of experience.`, go: '/resume' }],
  [/\b(s ?rocks?|rocks music|music)\b/, { a: 'For S Rocks Music, a music-services marketplace, she designed four connected products: a customer app, a website, and a partner app and web. She also built a design system with 40+ components, and shortened the path from discovery to booking.', go: '/resume' }],
  [/\b(10 ?turtle|ten turtle|turtle|e ?commerce|consumer brands?)\b/, { a: 'At 10Turtle she designed for several e-commerce and consumer brands on short sprints. Agreeing on structure through early wireframes cut down the revision rounds, and her style guide made new screens faster to start.', go: '/resume' }],
  [/\b(logicwind|healthcare|health|clinic|medical|patient|doctor|hospital)\b/, { a: 'At Logicwind she designed a clinic patient app that joins doctor, nutrition and exercise coaching in one journey, in about 80 hours. She also redesigned an EV charging experience and created a brand identity there. The clinic app has no case study here, but it’s on her résumé.', go: '/resume' }],
  [/\b(small|short|quick|tiny) (projects?|jobs?|tasks?|gigs?)\b/, { a: `Yes. ${freelance.a}`, go: CONTACT }],
  [/\b(big|large|complex|complicated|enterprise) (products?|projects?|apps?|systems?)\b/, { a: 'Yes. For S Rocks Music she designed four connected products and a design system with 40+ components, and the clinic app at Logicwind joins doctor, nutrition and exercise coaching in one journey.', go: '/resume' }],
  [/\b(is she|she is) (a |an )?(ux|ui|product|web|graphic)\b/, { a: 'She’s a product designer, so she does both UX and UI: research, flows and wireframes, then the final screens.' }],
  [/\b(nice|good|great|cool|beautiful|amazing|lovely) (work|job|site|website|portfolio|stuff)\b/, { a: 'Glad you like it!' }],
  [/\b(freelanc\w*|contract|gig|side project|part time)\b/, { a: `Yes. ${freelance.a}`, go: CONTACT }],
  [/\b(full ?time|permanent|open to work|open for (work|job)|available|availability|join us|join our|looking for (a )?(job|work|role)|vacancy|opening|job offer)\b/, { a: fulltime.a, go: CONTACT }],
  [/\bwhy (should|would) (we|i|anyone)|why (hire|choose|pick) (her|drashti)|good fit|\bfit\b|stand out|different from|unique|what makes (her|drashti)|is (she|drashti) (any )?good$|talented|strengths?|good at|best at\b/, { a: 'She starts from what people struggle with and turns it into clear flows. In one year she has designed four connected products for a music marketplace, a clinic app and a design system with 40+ components, and she can take an idea from research to brand and developer handoff.', go: '/#work' }],
  [/\b(weak\w*|limitations?|bad at|not good|cons|improve|downside|drawbacks?|lack\w*)\b/, { a: 'She’s early in her career, with one year of experience. Her case studies show the design work, not numbers measured after launch. She knows HTML and CSS but isn’t a software developer.' }],
  [/\b(hire|hiring|recruit\w*|repl(y|ies)|respond|response|work with her|collaborat\w*|contact|reach|email|mail|message|get in touch|connect|talk to her|meet|meeting|interview|book a call|book her|schedule|letter)\b/, { a: hire.a, go: CONTACT }],
  [/\b(cv|resume|pdf|biodata)\b/, { a: 'Her résumé is on this site, and you can download it as a PDF there.', go: '/resume' }],
  [/\b(cgpa|gpa|marks|grades?|score)\b/, { a: `Her CGPA is ${school.cgpa}, in a ${school.degree} at ${school.at}.`, go: '/resume' }],
  [/\b(certificat\w*|certified|courses?|google ux|training|workshops?|coursera|udemy)\b/, { a: `She has the ${learned[0][0]}, and took ${and(learned.slice(1).map(([n, w]) => `${n} (${w})`))}.`, go: '/about' }],
  [/\b(education|educated|study|studied|(?<!case )studies|studying|degree|college|university|bca|graduat\w*|school|qualifications?|academic)\b/, { a: `She has a ${school.degree} from ${school.at}, ${school.when}, and the Google UX Design Professional Certificate.`, go: '/resume' }],
  [/\b(who|how|what|did)\b.*\b(made|make|built|build|designed|created|coded|developed)\b.*\b(site|website|portfolio|this|page)\b|\b(this|the|her) (site|website|portfolio)\b.*\b(made|built|coded|template)\b/, { a: 'Drashti designed this website, and it was built with Claude.' }],
  [/\b(are you|r u|you are) (a |an )?(ai|bot|robot|human|real|person|chatgpt|claude|drashti)\b|who are you|what are you|your name|about yourself|introduce yourself/, { a: 'I’m the assistant on Drashti’s portfolio, not a person. I can tell you about her work, experience and how to hire her.' }],
  [/\b(design systems?|components?|style guides?|ui kit|8pt|tokens?)\b/, { a: 'Yes. At S Rocks Music she created a design system with 40+ components on an 8pt grid, so engineers could build from it directly. At 10Turtle she made a reusable style guide.', go: '/resume' }],
  [/\b(accessib\w*|wcag|a11y)\b/, { a: 'Accessibility is one of her listed skills, to the WCAG 2.1 AA standard.', go: '/resume' }],
  [/\b(developers?|engineers?|handoff|hand off|code|coding|coder|html|css|javascript|react|frontend|front end|programming|backend)\b/, { a: 'She knows HTML and CSS and is used to handing designs to engineers. Her S Rocks Music design system was made so they could build from it directly. She’s a designer though, not a software developer.', go: '/resume' }],
  [/\b(without ai|depend\w* on ai|rely|relies)\b/, { a: 'Yes, she can work without AI. She uses it when it helps, mostly for quick versions of a screen, and makes the design decisions herself.' }],
  [/\b(ai|artificial|chatgpt|claude|gpt|midjourney|replit)\b/, { a: 'She uses AI when it helps, mostly to try quick versions of a screen and to prototype. The design decisions are hers. She also took the course The AI Driven Product Designer.', go: '/about' }],
  [/\b(after effects|sketch|blender|cinema 4d|webflow|canva|figjam|principle|protopie|3d|three ?js|unity|premiere)\b/, { a: `That one isn’t on her list. She works with ${and(tools.slice(0, 5))}.`, go: '/resume' }],
  [/\b(motion|animation|animations|animate)\b/, { a: 'Yes, motion design is one of her services. There’s no separate case study for it yet, but this website is full of it.', go: CONTACT }],
  [/\b(framer)\b/, { a: 'Yes, she designs and builds Framer websites. There’s no Framer case study here yet, so ask her for examples.', go: CONTACT }],
  [/\b(tools?|softwares?|figma|photoshop|illustrator|adobe|xd|apps? does she use|programs?)\b/, { a: `She works mostly in Figma, along with ${and(tools.slice(1, 7))}.`, go: '/about' }],
  [/\b(brand\w*|rebrand\w*|logos?|identity|packag\w*|graphic|illustrat\w*)\b/, { a: 'Yes. Roast is a full coffee brand: logo, illustrated bean characters, palette, three packs, stickers and loyalty cards. She also created a brand identity for a consumer brand at Logicwind.', go: page('roast') }],
  [/\b(research|tested|testing|usability|user testing|interviews?|personas?|wireframes?|process|workflow|approach|how does she (work|design|start)|method\w*|steps)\b/, { a: 'She starts with people and what hurts them, then personas, a user flow and grey wireframes, and only then the visual design. After that, people try it. EV Finder shows that whole path best.', go: page('ev') }],
  [/\b(feedback|critique|criticism|team|teamwork|alone|independently|lead|manage\w*|pressure|deadlines?)\b/, { a: 'She has worked in a product team, an agency and a startup, often on short sprints. At 10Turtle, early wireframes helped cut revision rounds. For real stories about teamwork, ask her directly.', go: CONTACT }],
  [/\b(basics?|fundamentals?|layout|typography|colou?r theory|hierarchy|grid)\b/, { a: 'Yes. Her work shows it: grey wireframes before colour, a component system on an 8pt grid, and type and colour systems for Veloura, Craftresume and Roast. She’s also Google UX Design certified.', go: '/#work' }],
  [/\b(best|strongest|favou?rite|top|proud\w*) (project|work|one|design|case study)\b/, { a: 'She hasn’t picked a favourite here. EV Finder shows her process most clearly, from research and wireframes to usability testing.', go: page('ev') }],
  [/\b(projects?|case stud\w*|portfolio|(her|your|the|any|some|design|previous|past|recent|see) works?\b|^works?$|her designs?|what has she (made|designed|done|built)|examples?|samples?|show me)\b/, { a: 'There are four case studies: EV Finder for booking an EV charger, Veloura for booking a salon, Craftresume for building a resume, and Roast, a coffee brand.', go: '/#work' }],
  [/\b(experience|experienced|years?|background|career|compan(y|ies)|clients?|worked|employ\w*|work history|industr\w*)\b/, { a: experience.a, go: '/resume' }],
  [/\b(apps?|mobile|ios|android)\b/, { a: 'Yes, she designs apps. EV Finder and Veloura are both mobile apps, and she designed a customer and a partner app for S Rocks Music.', go: '/#work' }],
  [/\b(websites?|web|landing pages?|saas|dashboards?)\b/, { a: 'Yes, she designs websites. Craftresume is the web case study here, and she redesigned the S Rocks Music website.', go: page('craftresume') }],
  [/\b(skills?|services?|offers?|what (all )?(can|does|do) (she|drashti)|what is she good|capable|speciali\w*|expert\w*|abilities|she do|she does)\b/, { a: `She does ${services}. Behind that: user research, flows, wireframes, prototypes, design systems and developer handoff.`, go: '/about' }],
  [/\b(ux|ui)\b.*\b(difference|vs|versus|mean|between)\b|\bdifference\b.*\b(ux|ui)\b|\bwhat (is|s) (ux|ui)\b/, { a: 'UX is how something works for a person, step by step. UI is what they see and touch along the way. Drashti does both.' }],
  [/\b(who|whos)\b.*\b(she|drashti|her|this|patadiya)\b|\b(about|introduce|know|tell me)\b.*\b(her|drashti|herself|she)\b|\b(her|full) name\b|\b(intro|introduction|summary|overview|bio)\b|\b(kind|type|sort) of designer\b|^(drashti|drashti patadiya|she|introduction|intro|about)$/, { a: 'Drashti Patadiya is a product designer based in India, with one year of experience in healthcare, EV charging, e-commerce and music. She designs apps, websites and brands, and she’s open to full-time and freelance work.', go: '/about' }],
  [/\b(hobb(y|ies)|interests?|free time|likes?|fun fact|story|why design|passion\w*|inspir\w*|become a designer)\b/, { a: 'Drawing came first, because at school it was the one subject without a right answer. A computer degree then led her to UI/UX, which felt like drawing that could fix something for somebody.', go: '/about' }],
  [/\b(goals?|future|five years|5 years|plans?)\b/, unsure('What she’s planning for the next few years')],
  [/\b(what can (you|u) do|what (can|should) i ask|help|how (can|do) (you|u) help|options)\b/, { a: 'You can ask me about Drashti’s projects, experience, skills, tools, studies, or how to hire her.' }],
  [/\b(how (are|r) (you|u)|how s it going|whats? up|sup)\b/, { a: 'I’m good, thank you! What would you like to know about Drashti?' }],
  [/\b(thanks?|thank (you|u)|thx|ty|great|nice|cool|awesome|perfect|good job|amazing|wow|love (it|this))\b/, { a: 'Glad that helped!' }],
  [/\b(bye|goodbye|see (you|ya)|good night)\b/, { a: 'Bye! Thanks for stopping by.' }],
  [/^(hi+|he+y+|hello+|hii+|hola|namaste|yo|good (morning|afternoon|evening))\b/, { a: 'Hi! Ask me about Drashti’s projects, experience or how to hire her.' }],
  [/^(ok|okay|k|hmm+|oh|yes|yeah|yep|sure|no|nope|alright|got it)( .{0,12})?$/, { a: 'Okay! Ask me anything else about Drashti’s work.' }],
];

/* ---------- typos ---------- */
const VOCAB = 'experience freelance freelancer project projects portfolio salary certificate certificates certification education university college relocate location contact email interview available availability developer developers accessibility branding animation figma framer photoshop illustrator resume veloura craftresume logicwind healthcare internship internships languages language weakness weaknesses strength strengths services website websites research wireframes wireframe usability prototype process workflow drashti designer packaging coffee charging station company companies skills software tools typography hiring remote linkedin behance dribbble pricing studied background problem audience client clients instructions strongest feedback'.split(' '), KNOWN = new Set(VOCAB);
const PLAIN = new Set('studies studying brand brands brief really about there their where which would could should these those other after before think thing things right great really people please better doing being start still since while whats project processes serve server place price prices stand sense makes tells shows design designs designed designing designers state action'.split(' '));
/** letters to change, add, drop or swap to get from a to b */
function far(a: string, b: string) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; }
const mend = (w: string) => { if (w.length < 5 || KNOWN.has(w) || PLAIN.has(w)) return w; let best = w, least = w.length > 7 ? 3 : 2; for (const v of VOCAB) if (v[0] === w[0] && Math.abs(v.length - w.length) < least) { const n = far(w, v); if (n < least) { least = n; best = v; } } return best; };
const tidy = (q: string) => q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']s\b/g, ' s').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(mend).join(' ');

/** an answer, or nothing when the question is about something it doesn't know */
export function answer(q: string, past: Past = [], path = '/'): Reply | undefined {
  const same = ready.find((r) => r.q === q); if (same) return same;
  const t = tidy(q); if (!t) return;
  const topic = () => TOPICS.find(([r]) => r.test(t))?.[1], direct = named(t);
  if (/\b(like|likes|love|loves|drink|drinks) coffee\b/.test(t) && !/\broast\b/.test(t)) return topic();
  if (direct && !/^(can i|i need|i want)?.*\b(her|a|the|download|see|get|send|view|share) (cv|resume)$/.test(t)) return about(direct, t);
  // "tell me more", "who is it for": back to the project they were just talking about, or the page they are on
  const points = /\b(it|its|this|that|(the|that|this) (one|project|app|case study))\b/.test(t), short = /^(and |ok |so )?(tell me more|more|more details?|go on|why|how|how so|explain|details?|continue|what else|really)( about (it|this|that|the project))?$/.test(t);
  const side = /^(and |so |ok )?(what|who|how|why)( s| is| was| were| did)?( the| her| its)? (problem|role|part|results?|impact|outcome|process|solution|challenge|audience|users?|purpose)( she (have|had|play|played|do|did))?$/.test(t);
  if (short || side || (points && /\b(who|why|how|role|part|problem|process|result|results|impact|more|launch\w*|client|about|test\w*|solve\w*|users?|audience|what is|did|do|results|purpose|flow|steps|special|download)\b/.test(t) && !/\b(she|her|drashti|hire|site|website|portfolio|you)\b(?!.*\b(role|part|do|did|make|made|design|test)\b)/.test(t))) {
    const here = work.find((w) => path === `/works/${w.slug}`)?.id, said = [...past].reverse().slice(0, 14).map((p) => { const l = work.filter((w) => p.text.includes(w.name)); return l.length === 1 ? l[0].id : l.length > 1 ? '' : p.role === 'user' ? named(tidy(p.text)) : undefined; }).find((x) => x !== undefined), id = said || here;
    if (id && !/\b(this|the) (site|website|portfolio)\b/.test(t)) return about(id, short ? `${t} more` : t);
    if (short) return { a: 'Sure. Would you like to hear about her projects, her experience or how to hire her?' };
  }
  return topic();
}
