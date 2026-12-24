/*  YOUR PROJECTS
    To swap a photo:  drop a file with a NEW name in the "photos" folder
                      and put that name here. Or paste a link.
    To add a project: copy one block, change the text. Any number works,
                      with one photo or many. Any size, any shape.
    The first photo is the cover, and looks best landscape.            */

const PROJECTS = [
  {
    name: "Brick House", type: "Architecture", place: "Trancoso", year: 2026,
    text: "Brick, timber and a garden that is slowly winning. Photographed over two mornings with every door left open.",
    story: "The owners asked for pictures of the house and got mostly pictures of the shade. The walls stay cool until noon, so the work happened early and the afternoons were for the garden.",
    format: "Medium format film", client: "The architects",
    photos: ["cherries.webp", "house-at-dusk.webp", "reading-room.webp"],
  },
  {
    name: "Blue Hour", type: "Portrait", place: "Lisbon", year: 2026,
    text: "The sun is gone and the light is not. Twenty minutes a day, for as many days as it took.",
    story: "Every frame was made after sunset with whatever was left in the sky. No lamps, no reflectors, and a tripod only when hands got too cold to hold still.",
    format: "35mm film", client: "Personal work",
    photos: ["ice-cream.webp", "silhouette.webp", "portrait.webp"],
  },
  {
    name: "House Guest", type: "Interiors", place: "Porto", year: 2026,
    text: "Quiet rooms, good chairs and one visitor who did not fit on any of them.",
    story: "Four rooms in two apartments, photographed as if somebody had just stepped out. In one of them somebody clearly had not.",
    format: "Digital", client: "Interior magazine",
    photos: ["reading-room.webp", "paris-bilal-jwejiqiomig-unsplash.webp", "blue-wall.webp"],
  },
  {
    name: "Cold Water", type: "Travel", place: "Helgeland", year: 2025,
    text: "A week between small islands. Everybody promised to stay dry, and one of us did.",
    story: "We rented the smallest boat in the harbour and went wherever the wind allowed. The fall was not planned, but it was kept.",
    format: "35mm film", client: "Personal work",
    photos: ["blue-flower.webp", "alina-chernovolova-cap1lnjo5-q-unsplash.webp", "blue-hat.webp"],
  },
  {
    name: "Street Level", type: "Street", place: "New York", year: 2025,
    text: "Flowers, shoes, dogs and long shadows. Nobody was stopped and nothing was arranged.",
    story: "One lens, one block at a time, always walking. The rule was to never turn around, which is why so many people are seen from behind.",
    format: "35mm film", client: "Personal work",
    photos: ["gallery-visit.webp", "brown-blazer.webp", "courier.webp"],
  },
  {
    name: "Tall Grass", type: "Portrait", place: "Skåne", year: 2025,
    text: "Portraits in open fields, where the wind decides what the hair does. The horse was the easiest to direct.",
    story: "Made over three late summers on the same few fields. The grass gets cut in September, so each year ends on a deadline set by a farmer.",
    format: "Medium format film", client: "Personal work",
    photos: ["blue-hat.webp", "close-up.webp", "portrait.webp"],
  },
  {
    name: "Thin Air", type: "Landscape", place: "Dolomites", year: 2025,
    text: "Up early, up high. Four days of walking for every hour of light worth keeping.",
    story: "Most of the time went into waiting for clouds to leave, and some of it into waiting for them to come back.",
    format: "Digital", client: "Travel magazine",
    photos: ["gilley-aguilar-ohjzqsuctti-unsplash.webp", "blue-flower.webp", "silhouette.webp"],
  },
  {
    name: "Screen Time", type: "Product", place: "Studio", year: 2024,
    text: "One display, one table and one toy car. Lit so the screen does most of the talking.",
    story: "A single soft light from the left and a long exposure for the screen. The car belonged to the assistant and was only meant to hold down a cable.",
    format: "Digital", client: "Product launch",
    photos: ["red-sunglasses.webp", "keithen-schwahn-1ecxalaldla-unsplash.webp", "ice-cream.webp"],
  },
  {
    name: "City Limits", type: "Architecture", place: "Seoul", year: 2024,
    text: "Where the city stops and what it looks like just before that.",
    story: "Buildings photographed from the last stop of every line. Some were finished years ago, and some are still deciding.",
    format: "Digital", client: "Architecture journal",
    photos: ["house-at-dusk.webp", "brown-blazer.webp", "gallery-visit.webp"],
  },
  {
    name: "Low Season", type: "Travel", place: "Queensland", year: 2024,
    text: "Beach towns after the visitors go home. The boards stay out, just in case.",
    story: "Two weeks on a coast that was almost closed. The cafes had one kind of cake, and everybody had time to talk.",
    format: "35mm film", client: "Travel magazine",
    photos: ["blue-wall.webp", "beige-look.webp", "red-sunglasses.webp"],
  },
  {
    name: "Night Shift", type: "Still life", place: "Studio", year: 2024,
    text: "Desks of people who say they are about to go to bed.",
    story: "Shot between eleven and three in rooms lit by nothing but the work itself. Nobody tidied up first, or at least nobody admitted it.",
    format: "Digital", client: "Personal work",
    photos: ["peonies.webp", "cherries.webp", "close-up.webp"],
  },
  {
    name: "Corner Shop", type: "Editorial", place: "Malmö", year: 2023,
    text: "Coffee, magazines and the two people who know what you want before you do.",
    story: "A small series about the places on one street that know you by your order. The couple in the bookshop asked for a copy, and it now hangs behind the till.",
    format: "Instant and 35mm film", client: "City guide",
    photos: ["cesar-la-rosa-vtbh0bmbobi-unsplash.webp", "orange-coat.webp", "beige-look.webp"],
  },
  {
    name: "Crossing", type: "Street", place: "London", year: 2023,
    text: "Bridges and the people halfway over them.",
    story: "Two cities, two ways of getting to the other side. The best spot was always the one where everybody else was in a hurry.",
    format: "Digital", client: "Personal work",
    photos: ["courier.webp", "black-sunglasses.webp", "orange-coat.webp"],
  },
];

/*  The photo on the About page: a file name or a link, same as above  */
const ABOUT_PHOTO = "silhouette.webp";

/*  The photo on the Contact page  */
const CONTACT_PHOTO = "black-sunglasses.webp";

function unsplash(id) { return `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format`; }
