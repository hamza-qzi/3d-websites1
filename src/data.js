// Content for the site. Panels are the original artwork frames.
const pad = (n) => String(n).padStart(2, '0');
const p = (n) => `${import.meta.env.BASE_URL}panels/panel-${pad(n)}.webp`;
export const ink = (n) => `${import.meta.env.BASE_URL}panels/ink/panel-${pad(n)}.webp`;
export const panel = p;

export const EPISODES = [
  {
    title: 'Ferdinand Magellan',
    eraKey: 'sail',
    year: '1521',
    order: 4,
    era: '1519–1522',
    desc: 'Four ships leave Seville; one comes home. The strait, the Pacific, and the fight at Mactan against Datu Lapu-Lapu.',
    frames: [12, 13, 14, 15, 16, 17],
    alts: [
      'Magellan stands in the surf at Mactan as spears fly from both sides.',
      'Arrows rain down on helmeted Spanish soldiers.',
      'Datu Lapu-Lapu stands on a green ridge under a purple sky.',
      'Magellan beside a globe with his ship tracing a route around it.',
      'Magellan shakes hands with a crowned king on a green hill.',
      'A map of South America with the route through the Strait of Magellan.',
    ],
  },
  {
    title: 'The Bascinet',
    eraKey: 'ember',
    year: '1415',
    order: 2,
    era: 'c. 1415',
    desc: 'The helmet that went to Agincourt. A knight, a sunset, and the mud that decided the day.',
    frames: [0, 2, 3, 4],
    alts: [
      'A crowned knight in a bascinet walks across a field at sunset, sword in hand.',
      'Two knights clash in the rain, a poleaxe striking a helmet.',
      'The same clash, the instant after the impact.',
      'An overhead view of armies lined up across a muddy battlefield.',
    ],
  },
  {
    title: 'The Corinthian Helmet',
    eraKey: 'bronze',
    year: 'c. 450 BC',
    order: 1,
    era: 'Ancient Greece',
    desc: 'Bronze, beaten from a single sheet. Hoplites, shields and the forge that made them.',
    frames: [7, 8, 9, 10, 11],
    alts: [
      'Two Greek hoplites in Corinthian helmets face off with round shields.',
      'A hoplite pushes his helmet back with a satisfied grin.',
      'A spear glances off the crest of a Corinthian helmet.',
      'A phalanx locks shields in a tight formation.',
      'A smith hammers a bronze helmet beside a glowing forge.',
    ],
  },
  {
    title: 'Captain James Cook',
    eraKey: 'sail',
    year: '1770',
    order: 5,
    era: '1768–1779',
    desc: 'The Endeavour under full sail, a red-sky landing, and the beaches of the Pacific.',
    frames: [20, 21, 22],
    alts: [
      'HMS Endeavour under full sail on a grey sea.',
      'Cook and two marines on a red beach with a volcano and ship behind.',
      'Cook alone on a golden beach as his ship waits in the bay.',
    ],
  },
  {
    title: 'Robert Falcon Scott',
    eraKey: 'polar',
    year: '1912',
    order: 7,
    era: '1910–1913',
    desc: '“I am just going outside and may be some time.” The Terra Nova expedition, in one tent.',
    frames: [18],
    alts: ['Three explorers in a tent as a blizzard swirls outside; one says he is going outside.'],
  },
  {
    title: 'David Livingstone',
    eraKey: 'savanna',
    year: '1858',
    order: 6,
    era: '1850s',
    desc: 'Up the Zambezi on the Ma Robert, and a meeting under the great baobab.',
    frames: [19],
    alts: ['Two explorers rest beneath a huge baobab tree at sunset.'],
  },
  {
    title: 'Helmets of War',
    eraKey: 'ember',
    year: 'Series',
    order: 3,
    era: 'Series',
    desc: 'Short explainers, one helmet each: the Viking helm, the Great Helm, the Boar’s Tusk.',
    frames: [6, 5, 1],
    alts: [
      'A Viking in a horned helmet raises an axe against a gold burst.',
      'A knight in a great helm on horseback outside a camp with a trebuchet.',
      'A Mycenaean warrior in a boar’s tusk helmet on an unrolled scroll.',
    ],
  },
].map((e) => ({ ...e, src: e.frames.map(p), ink: e.frames.map(ink) }))
  .sort((a, b) => a.order - b.order);

export const SERVICES = [
  { name: '2D ink animation', rate: 120, desc: 'Hand-traced characters with thin limbs and real personality.' },
  { name: '3D / CGI animatic', rate: 180, desc: 'Toon-shaded models with boiling outlines, for volume and drama.' },
  { name: 'Retention editing', rate: 45, desc: 'Whip-pans, impact frames and pacing that never lets go.' },
  { name: 'Storyboards', rate: 30, desc: 'Fast visual drafts that lock the rhythm before any ink.' },
  { name: 'Kinetic type', rate: 60, desc: 'Titles and captions that land on the beat.' },
  { name: 'Shorts & cutdowns', rate: 35, desc: 'Vertical cuts of the best moments, built to loop.' },
];

export const HELMETS = [
  { key: 'bascinet', name: 'Bascinet', specs: [['Era', '14th–15th c.'], ['Shading', '3-step toon ramp'], ['Outline', 'Inverted hull, boiling at 12 fps'], ['Used in', 'The Bascinet']] },
  { key: 'greathelm', name: 'Great Helm', specs: [['Era', '12th–14th c.'], ['Shading', '3-step toon ramp'], ['Outline', 'Inverted hull, boiling at 12 fps'], ['Used in', 'Helmets of War']] },
  { key: 'corinthian', name: 'Corinthian', specs: [['Era', '7th–5th c. BC'], ['Shading', '3-step toon ramp'], ['Outline', 'Inverted hull, boiling at 12 fps'], ['Used in', 'The Corinthian Helmet']] },
  { key: 'viking', name: 'Viking', specs: [['Era', 'Popular myth'], ['Shading', '3-step toon ramp'], ['Outline', 'Inverted hull, boiling at 12 fps'], ['Note', 'Real Viking helmets had no horns. We draw them anyway.']] },
];
