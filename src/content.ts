import avatar from '../used images/photos/avatar.png'
import candid1 from '../used images/photos/candid-1.jpg'
import candidSketch from '../used images/photos/candid-2-sketch.jpg'
import headshot from '../used images/photos/headshot.jpeg'
import profileAlt from '../used images/photos/profile-alt.webp'
import wordmark from '../used images/brand and logos/wordmark.png'

import evCover from '../used images/case-studies/ev-finder/cover.png'
import evShot1 from '../used images/case-studies/ev-finder/shot-1.png'
import evShot2Tall from '../used images/case-studies/ev-finder/shot-2-tall.png'
import evShot3 from '../used images/case-studies/ev-finder/shot-3.png'
import evShot4 from '../used images/case-studies/ev-finder/shot-4.png'
import evShot5 from '../used images/case-studies/ev-finder/shot-5.png'
import evShot6 from '../used images/case-studies/ev-finder/shot-6.png'
import evShot7 from '../used images/case-studies/ev-finder/shot-7.png'

import velouraCover from '../used images/case-studies/veloura/cover.jpg'
import velouraShot1 from '../used images/case-studies/veloura/shot-1.png'
import velouraShot2 from '../used images/case-studies/veloura/shot-2.png'
import velouraShot3 from '../used images/case-studies/veloura/shot-3.png'
import velouraShot4 from '../used images/case-studies/veloura/shot-4.png'
import velouraShot5Tall from '../used images/case-studies/veloura/shot-5-tall.png'

import resumeCover from '../used images/case-studies/resume-builder/cover.jpg'
import resumeShot1 from '../used images/case-studies/resume-builder/shot-1.png'
import resumeShot2 from '../used images/case-studies/resume-builder/shot-2.png'
import resumeShot3 from '../used images/case-studies/resume-builder/shot-3.png'
import resumeShot4 from '../used images/case-studies/resume-builder/shot-4.png'
import resumeShot5 from '../used images/case-studies/resume-builder/shot-5.png'

import roastCover from '../used images/case-studies/roast/cover.png'
import roastShot1Tall from '../used images/case-studies/roast/shot-1-tall.webp'

export const photos = { avatar, headshot, profileAlt, candid1, candidSketch, wordmark }

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/works' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export const socials = [
  { label: 'Linkedin', href: 'https://www.linkedin.com/in/drashtipatadiya/' },
  { label: 'Behance', href: 'https://www.behance.net/drashtipatadiya' },
  { label: 'Dribbble', href: 'https://dribbble.com/drashtipatadiya' },
  { label: 'Portfolio v1', href: 'https://drashtipatadiyaa.framer.website/' },
]

export const resumeUrl = '/resume'

export const email = 'drstiipatadiya@gmail.com'
export const mailtoHref = `https://mail.google.com/mail/u/0/?to=${email}&fs=1&tf=cm`

/**
 * Words confirmed cycling in the live site's footer headline
 * ("Let's ___ incredible work together."). Only "Design" and "Shape" were
 * directly observed — do not add more without confirming on the live site.
 */
export const footerCyclingWords = ['Design', 'Shape']

export type Project = {
  slug: string
  name: string
  category: string
  description: string
  cover: string
  coverAlt: string
  screenshots: { src: string; alt: string; persona?: boolean; width?: number; height?: number; custom?: 'veloura-design-system' }[]
  problemStatement?: string
  outcome?: string
}

export const projects: Project[] = [
  {
    slug: 'ev-charging-station-finder',
    name: 'EV Finder - EV Charging & Station Booking App',
    category: 'Product Design',
    description:
      'A mobile app designed to simplify EV charging through station discovery, charger availability, slot booking, and seamless payments.',
    cover: evCover,
    coverAlt: 'EV Finder app home screen showing nearby charging stations',
    screenshots: [
      { src: evShot1, alt: 'EV Finder app screen' },
      { src: evShot2Tall, alt: 'EV Finder user flow', width: 8128, height: 15520 },
      { src: evShot3, alt: 'Primary persona — EV commuter', persona: true },
      { src: evShot4, alt: 'Secondary persona — Anita Shah', persona: true },
      { src: evShot5, alt: 'EV Finder app screen' },
      { src: evShot6, alt: 'EV Finder app screen' },
      { src: evShot7, alt: 'EV Finder app screen' },
    ],
    problemStatement:
      'Finding and booking an EV charging slot often means switching between multiple apps, calling ahead to check charger availability, and dealing with unclear pricing. This fragmented process makes it harder to plan a charging stop with confidence.',
    outcome:
      'EV Finder brings station discovery, live charger availability, slot booking and payment into a single flow, so drivers can plan and pay for a charging session without leaving the app.',
  },
  {
    slug: 'veloura',
    name: 'Veloura - Beauty Salon Booking App',
    category: 'Product Design',
    description:
      'A mobile salon booking app that helps people discover beauty services, compare salons and book appointments in a few simple steps.',
    cover: velouraCover,
    coverAlt: 'Veloura beauty salon booking app cover',
    screenshots: [
      { src: velouraShot1, alt: 'Veloura app screen' },
      { src: velouraShot2, alt: 'Veloura app screen' },
      { src: velouraShot3, alt: 'Veloura app screen' },
      { src: velouraShot4, alt: 'Veloura app screen' },
      { src: velouraShot5Tall, alt: 'Veloura design system', custom: 'veloura-design-system' },
    ],
    problemStatement:
      'Finding and booking a beauty appointment can involve switching between social media pages, contacting salons, checking service prices, and coordinating available time slots. This fragmented process makes it harder to compare options and choose confidently.',
    outcome:
      'Booking beauty appointments is often inconvenient. Users have to contact multiple salons, check availability manually, compare services, and coordinate appointment times, making the process time consuming and frustrating.',
  },
  {
    slug: 'resume-builder-web-design',
    name: 'Craftresume - Resume Builder Web Design',
    category: 'Web Design',
    description:
      'A resume builder website with AI-powered suggestions that helps job seekers create clean, professional resumes quickly.',
    cover: resumeCover,
    coverAlt: 'Resume builder website mockup',
    screenshots: [
      { src: resumeShot1, alt: 'CraftResume screen' },
      { src: resumeShot2, alt: 'CraftResume detail' },
      { src: resumeShot3, alt: 'CraftResume detail' },
      { src: resumeShot4, alt: 'CraftResume detail' },
      { src: resumeShot5, alt: 'CraftResume screen' },
    ],
    problemStatement:
      'Creating a strong resume can be challenging, especially when users are unsure how to structure their experience, highlight relevant skills, or choose the right format. Building and editing a resume can be time-consuming, and it is not always clear whether the final document follows ATS-friendly practices.',
    outcome:
      'CraftResume brings the resume-building process into one place with guided detail entry, professional templates, and a live preview. Users can organize their information, refine their content, and create a clear, polished, job-ready resume with less effort.',
  },
  {
    slug: 'roast-coffee-branding',
    name: 'Roast - Coffee bean branding design',
    category: 'Brand design',
    description:
      'A bold, playful coffee brand identity with expressive typography, a hand-drawn illustration world and packaging that gives everyday coffee more personality.',
    cover: roastCover,
    coverAlt: 'Roast coffee brand identity cover',
    screenshots: [{ src: roastShot1Tall, alt: 'Roast brand design system', width: 1920, height: 16208 }],
  },
]

export type JourneyItem = {
  role: string
  company: string
  website: string
  initials: string
  period: string
  current?: boolean
  body: string
  yearLabel: string
}

export const journey: JourneyItem[] = [
  {
    role: 'UX/UI Intern',
    company: 'Logicwind',
    website: 'https://www.logicwind.com/',
    initials: 'LW',
    period: 'Aug 2026 – Present',
    current: true,
    body: 'Worked on AI, healthcare, and EV projects, branding, and design systems.',
    yearLabel: '2026',
  },
  {
    role: 'UI/UX Design Intern',
    company: '10Turtle',
    website: 'https://10turtle.com/',
    initials: '10T',
    period: 'May 2026 – Jul 2026',
    body: 'Designed websites and digital experiences for e-commerce and consumer brands.',
    yearLabel: '2026',
  },
  {
    role: 'UI/UX Design Intern',
    company: 'S Rocks Music',
    website: 'https://www.srocksmusic.studio/',
    initials: 'SR',
    period: 'May 2025 – Oct 2025',
    body: 'Designed 4 connected music-tech products for mobile and web.',
    yearLabel: '2025',
  },
]

export const aboutStory = [
  'My journey into design began long before I knew it could be a career.',
  'Growing up, drawing was my favourite part of school. While other subjects had rules and right answers, drawing gave me the freedom to imagine, explore, and create something of my own.',
  "Years later, while pursuing my Bachelor's, I discovered that creativity and technology didn't have to exist separately. I could bring them together.",
  "That's when I found UI/UX design, a field that allowed me to reconnect with my childhood love for creating while exploring how technology could solve real human problems.",
  'What started as a love for drawing gradually evolved into a curiosity about people, their behaviours, and how thoughtful design can make everyday experiences better.',
  'Today, as a Product Designer, I bring together creativity, curiosity, and technology to design experiences that are not only visually compelling but also meaningful, intuitive, and human.',
  "I'm still that curious kid who loved creating things. The canvas has just changed.",
]
