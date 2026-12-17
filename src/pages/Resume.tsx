import { DownloadSimple } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { email, socials } from '../content'

export function Resume() {
  return (
    <article className="mx-auto max-w-4xl px-4 pt-24 pb-20 print:max-w-none print:p-0">
      <style>{'@media print { body:has(.resume-sheet) :is(header,footer,.grain,#main ~ *) {display:none!important} }'}</style>
      <a href="/Drashti_Patadiya_UX_Resume.pdf" download className="w-fit mb-4 ml-auto flex cursor-pointer items-center gap-2 rounded-full bg-signal px-4 py-3 text-sm text-white hover:bg-doodle-cobalt-dark print:hidden">
        <DownloadSimple size={18} /> Download PDF
      </a>
      <div className="resume-sheet border border-ink/10 bg-white px-5 py-8 text-[15px] leading-relaxed shadow-xl sm:p-12 print:border-0 print:p-0 print:font-[Arial] print:text-[10pt] print:leading-[1.25] print:shadow-none [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:border-b [&_h2]:font-bold [&_h2]:tracking-wide print:[&_h2]:mt-3 print:[&_h2]:mb-1">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Drashti Patadiya</h1>
          <p className="my-1 font-medium">Product Designer · UI/UX Designer · Healthcare and AI Products</p>
          <div className="flex flex-wrap justify-center gap-x-3 text-sm print:text-[10pt] [&_a]:underline">
            <a href={'mailto:' + email}>{email}</a>
            <a href="tel:+917043121749">+91 70431 21749</a>
            <Link to="/">Portfolio</Link>
            <a href={socials[0].href}>LinkedIn</a>
            <span>Open to relocate</span>
          </div>
        </div>
        <h2>PROFESSIONAL SUMMARY</h2>
        <p>Product Designer with 1 year of experience across internships (product team, agency, startup). Designed mobile and web products from scratch, including a healthcare app, an EV charging app, and a music-services marketplace, from user flows to design systems and developer handoff. Experienced in booking and marketplace journeys and in designing and prototyping with AI (Claude, MCP, Figma Make). Google UX Design Certified.</p>
        <h2>SKILLS</h2>
        <p>Design - UI/UX Design, Product Design, Design Systems, User Research, Information Architecture, User Flows, Wireframing, Interaction Design, Prototyping, Responsive Design, Accessibility, Visual Design, Brand Design, Accessibility (WCAG 2.1 AA)</p>
        <p>Tools - Figma, Adobe Photoshop, Adobe Illustrator, Adobe XD, Framer</p>
        <p>AI - Claude code, ChatGPT, Replit, Figma make, Development - HTML/CSS, Responsive Web Design, Developer Handoff</p>
        <h2>EXPERIENCE</h2>
        <section className="mb-5 break-inside-avoid print:mb-2">
          <h3 className="flex flex-wrap justify-between gap-x-3 font-bold"><span>UX/UI Intern - Logicwind</span><span className="font-normal">Aug 2026 - Present</span></h3>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Designed a clinic patient app uniting doctor, nutrition and exercise coaching in one guided journey with a first-time flow built around the required first consultation, delivered in about 80 hours using Claude and MCP to speed up exploration.</li>
            <li>Redesigned the EV charging experience by streamlining station discovery, comparing charging options, and simplifying the reservation journe, validated design decisions through usability testing.</li>
            <li>Created a brand identity (logo, color, type system) for a consumer brand across its touchpoints.</li>
          </ul>
        </section>
        <section className="mb-5 break-inside-avoid print:mb-2">
          <h3 className="flex flex-wrap justify-between gap-x-3 font-bold"><span>UI/UX Design Intern - 10Turtle</span><span className="font-normal">May 2026 - July 2026</span></h3>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Delivered UI for several e-commerce and consumer-goods clients on short sprints, adapting each visual direction to the brand's audience and goals.</li>
            <li>Reduced revision rounds by aligning clients on structure through early wireframes before moving to high-fidelity.</li>
            <li>Created a reusable style guide (typography, spacing, hierarchy) that kept work consistent across projects and made new screens faster to start.</li>
          </ul>
        </section>
        <section className="mb-5 break-inside-avoid print:mb-2">
          <h3 className="flex flex-wrap justify-between gap-x-3 font-bold"><span>UI/UX Design Intern - S. Rocks Music Pvt Ltd</span><span className="font-normal">May 2025 - Oct 2025</span></h3>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Designed 4 connected products (customer app, redesigned website, partner app + web) for a music-services marketplace, starting from user flows and information architecture.</li>
            <li>Created a design system for the music platform: a 40+ component library with standardized layouts on an 8pt grid, so new screens stayed consistent and engineers could build from it directly.</li>
            <li>Shortened the path from discovery to booking on the customer website by restructuring service pages and navigation.</li>
          </ul>
        </section>
        <h2>CERTIFICATIONS</h2>
        <ul className="list-disc pl-5">
            <li>Google UX Design Professional Certificate (Coursera / Google)</li>
            <li>The AI Driven Product Designer - Linkedin</li>
            <li>Figma for UI/UX Design - Udemy</li>
            <li>3 Day AI/ML, Robotics & 3D Printing Workshop - IIT Delhi</li>
        </ul>
        <h2>EDUCATION</h2>
        <p>Bachelor of Computer Applications (BCA) - Sarvajanik University</p>
        <p>July 2023 - May 2026 | CGPA: 8.4</p>
      </div>
    </article>
  )
}
