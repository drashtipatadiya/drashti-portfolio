import assert from 'node:assert/strict';
import { initAnalytics } from '../src/scripts/analytics.ts';

// Exercise the actual production implementation without real tracking calls.
class ElementMock {
  constructor(selectors = []) { this.selectors = selectors; }
  matches(selector) { return this.selectors.includes(selector); }
  closest(selector) { return this.matches(selector) ? this : null; }
}
class AnchorMock extends ElementMock {
  constructor(href, selectors = []) { super(['a[href], button', ...selectors]); this.href = href; }
}
globalThis.Element = ElementMock;
globalThis.HTMLAnchorElement = AnchorMock;

function fixture(origin = 'https://drashtipatadiya.vercel.app', existingTag = false) {
  const handlers = new Map(), scripts = [];
  const add = (name, fn) => handlers.set(name, [...(handlers.get(name) || []), fn]);
  const fire = (name, event = {}) => (handlers.get(name) || []).forEach(fn => fn(event));
  globalThis.location = { origin, pathname: '/', search: '?email=private@example.com', hash: '#private' };
  globalThis.window = { addEventListener: add };
  globalThis.document = {
    referrer: 'https://www.google.com/search?q=private@example.com',
    querySelector: () => existingTag ? {} : null,
    createElement: () => ({}),
    head: { append: script => scripts.push(script) },
    addEventListener: add,
  };
  const commands = () => (window.dataLayer || []).map(args => [...args]);
  const events = name => commands().filter(([command, event]) => command === 'event' && (!name || event === name));
  return { scripts, handlers, commands, events, fire };
}
let t = fixture('http://localhost:4321');
initAnalytics();
assert.equal(t.scripts.length, 0);
t = fixture('https://preview-123.vercel.app');
initAnalytics();
assert.equal(t.scripts.length, 0);
t = fixture(undefined, true);
initAnalytics();
assert.equal(t.scripts.length, 0);
t = fixture();
initAnalytics();
initAnalytics();
assert.equal(t.scripts.length, 1);
assert.equal(t.handlers.get('astro:page-load').length, 1);
assert.equal(t.handlers.get('click').length, 1);
assert.equal(t.commands().find(([c]) => c === 'config')[2].send_page_view, false);
assert.equal(t.events('page_view').length, 1);
assert.equal(t.events('page_view')[0][2].page_referrer, 'https://www.google.com/');
t.fire('astro:page-load');
location.hash = '#contact';
t.fire('astro:page-load');
assert.equal(t.events('page_view').length, 1);
for (const slug of ['ev-charging-station-finder', 'veloura', 'resume-builder-web-design', 'roast-coffee-branding']) {
  location.pathname = '/works/' + slug;
  t.fire('astro:page-load'); t.fire('astro:page-load');
  assert.equal(t.events('case_study_view').at(-1)[2].case_study, slug);
}
assert.equal(t.events('case_study_view').length, 4);
location.pathname = '/works/ev-charging-station-finder';
t.fire('astro:page-load');
assert.equal(t.events('case_study_view').length, 5);
location.pathname = '/resume';
t.fire('astro:page-load');
assert.equal(t.events('page_view').length, 7);
const click = (target, type = 'click', button = 0) => t.fire(type, { target, type, button });
click(new AnchorMock(location.origin + '/drashti-patadiya-resume.pdf'));
click(new AnchorMock('https://www.linkedin.com/in/drashtipatadiya/'));
click(new AnchorMock('mailto:private@example.com?subject=private-content'));
click(new AnchorMock(location.origin + '/#contact'));
click(new ElementMock(['a[href], button', '#contact button[data-copy]']));
click(new ElementMock(['a[href], button', '#contact .mail button[type="submit"]']));
click(new ElementMock(['a[href], button', '#contact button[data-act="start"]']));
click(new AnchorMock(location.origin + '/#contact', ['[data-helper]']));
click(new ElementMock(['a[href], button', '[data-helper]']));
click(new AnchorMock('https://www.linkedin.com/in/drashtipatadiya/'), 'auxclick', 1);
click(new AnchorMock('https://www.linkedin.com/in/drashtipatadiya/'), 'auxclick', 2);
assert.equal(t.events('resume_download').length, 1);
assert.equal(t.events('linkedin_click').length, 2);
assert.equal(t.events('email_click').length, 2);
assert.equal(t.events('contact_click').length, 3);
location.pathname = '/doodle';
location.hash = '#private-doodle-content';
t.fire('astro:page-load');
location.pathname = '/private@example.com';
t.fire('astro:page-load');
assert.equal(t.events('page_view').at(-1)[2].page_location, location.origin + '/404');
const payload = JSON.stringify(t.commands());
for (const forbidden of ['private@example.com', 'private-content', 'private-doodle-content', '#contact', '/in/drashtipatadiya/']) assert.ok(!payload.includes(forbidden), 'PII or raw destination leaked');
assert.equal(t.events('page_view').length, 9);
console.log('Analytics checks passed: production gate, single initialization, Astro routes, six event types, assistant exclusion and sanitized payloads.');
