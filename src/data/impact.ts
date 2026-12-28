/** What each project changed, in the order senior case studies tell it: facts, result, what to measure, what stuck.
    Every line can be counted in the designs. No launch numbers are claimed, because there are none. */
export interface Impact { facts: [string, string][]; title: string; text: string; bill: [string, string][]; total: [string, string]; watch: string[]; stuck: string }
export const impact: Record<string, Impact> = {
  ev: {
    facts: [['For', 'Daily commuters and fleet managers'], ['My part', 'Personas, user flow, wireframes, final screens'], ['Made', 'A mobile app, from sign-up to charging summary']],
    title: 'What a driver gets back.', text: 'Every pain point on the list has an answer you can tap. I put the new flow through usability testing too, to see if it holds up when someone else is driving.',
    bill: [['Apps to open', '1'], ['Calls to make', '0'], ['Prices to guess', '0'], ['Pains answered', '6 of 6'], ['Plan Bs if it’s full', '3']], total: ['Next stop', 'planned'],
    watch: ['How many drivers who open a station finish a booking', 'How long it takes from the map to a reserved slot', 'How often “notify me” ends in a charge'],
    stuck: 'The most useful screen is the one for when nothing’s free.',
  },
  veloura: {
    facts: [['For', 'People who book a salon between two meetings'], ['My part', 'Persona, user flow, screens, colour and type'], ['Made', 'A mobile app, from first look to my bookings']],
    title: 'What Priya gets back.', text: 'Services, prices, opening hours and ratings are on the salon’s page already, so there’s nothing left to message them about. You compare and book in the same place, and your past visits stay there too.',
    bill: [['Salons to message', '0'], ['Prices to ask for', '0'], ['Apps to open', '1'], ['Old bookings to dig up', '0'], ['Phone calls at lunch', '0']], total: ['Lunch break', 'saved'],
    watch: ['How long it takes from opening the app to a confirmed time', 'How many people book on their first visit', 'How many come back to the same stylist'],
    stuck: 'Nobody opens a salon app to look at an app. They want the haircut.',
  },
  craftresume: {
    facts: [['For', 'Job seekers who’d rather be applying'], ['My part', 'Persona, user flow, web pages, colour and type'], ['Made', 'A website, from log in to finished resume']],
    title: 'What Sneha gets back.', text: 'She picks a template, fills in her details and watches the page as she types. The layout looks after itself, and when the words won’t come, the AI writer suggests some.',
    bill: [['Margins to fight', '0'], ['Blank pages to face', '0'], ['Steps, start to finish', '6'], ['Extra tools to open', '0'], ['Help with the words', 'yes']], total: ['Her evening', 'free'],
    watch: ['How many people who start a resume finish it', 'Which step they leave on', 'How often they keep the AI’s words, or change them'],
    stuck: 'A blank page is scary. A half-filled one isn’t.',
  },
  roast: {
    facts: [['For', 'Anyone who isn’t awake yet'], ['My part', 'Logo, illustration, palette, packaging'], ['Made', 'Three packs, a pattern, stickers and cards']],
    title: 'What the shelf gets.', text: 'You can tell the roast by its colour before you read a word. And one cast of beans carries the packs, the pattern, the stickers and the cards, so it’s the same brand wherever you meet it.',
    bill: [['Roasts', '3'], ['Colours to tell them apart', '3'], ['Colours in the palette', '5'], ['Typefaces', '2'], ['Very serious beans', '0']], total: ['Your morning', 'better'],
    watch: ['If people can name the roast from across the shop', 'Which pack gets picked up first', 'How many loyalty cards come back full'],
    stuck: 'You can be silly, as long as the back still tells you how to brew it.',
  },
};
