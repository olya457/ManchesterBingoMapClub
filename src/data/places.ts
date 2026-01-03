export type PlaceCategoryId = 'city_culture' | 'sports_entertainment' | 'food_atmosphere';

export type Place = {
  id: string;
  categoryId: PlaceCategoryId;
  title: string;
  description: string;
  lat: number;
  lng: number;
  facts: string[];
  image: any;
};

export const PLACE_CATEGORIES: { id: PlaceCategoryId; title: string }[] = [
  { id: 'city_culture', title: '🏙️ City and Culture' },
  { id: 'sports_entertainment', title: '⚽ Sports and entertainment' },
  { id: 'food_atmosphere', title: '🍽️ Food and Atmosphere' },
];

const IMAGES = {
  manchester_art_gallery: require('../assets/manchester_art_gallery.png'),
  john_rylands_library: require('../assets/john_rylands_library.png'),
  manchester_cathedral: require('../assets/manchester_cathedral.png'),
  old_trafford: require('../assets/old_trafford.png'),
  etihad_stadium: require('../assets/etihad_stadium.png'),
  ao_arena: require('../assets/ao_arena.png'),
  northern_quarter: require('../assets/northern_quarter.png'),
  mackie_mayor: require('../assets/mackie_mayor.png'),
  curry_mile: require('../assets/curry_mile.png'),
};

export const PLACES: Place[] = [
  {
    id: 'manchester_art_gallery',
    categoryId: 'city_culture',
    title: 'Manchester Art Gallery',
    description:
      "One of Manchester's most important cultural centers, combining classical art, modern design and local history. The gallery is located in the heart of the city and is ideal for a first acquaintance with the cultural life of Manchester.",
    lat: 53.4791,
    lng: -2.2405,
    facts: ['Entry is free for all visitors', 'The collection has over 25,000 exhibits'],
    image: IMAGES.manchester_art_gallery,
  },
  {
    id: 'john_rylands_library',
    categoryId: 'city_culture',
    title: 'John Rylands Library',
    description:
      'A magnificent neo-Gothic library that looks more like a historic palace than a place to read. It is one of the most photographed buildings in the city and a true pearl of architecture.',
    lat: 53.4808,
    lng: -2.2479,
    facts: ['Opened in 1900', 'One of the oldest parts of the New Testament is kept here'],
    image: IMAGES.john_rylands_library,
  },
  {
    id: 'manchester_cathedral',
    categoryId: 'city_culture',
    title: 'Manchester Cathedral',
    description:
      'A historic cathedral in the heart of the city, combining spirituality, architecture and tranquility amidst the city noise. Often used for concerts and cultural events.',
    lat: 53.485,
    lng: -2.2443,
    facts: ['The cathedral is over 600 years old', 'Has unique carved wooden choirs'],
    image: IMAGES.manchester_cathedral,
  },

  {
    id: 'old_trafford',
    categoryId: 'sports_entertainment',
    title: 'Old Trafford',
    description:
      'The legendary stadium of Manchester United football club, known as the "Theatre of Dreams". A must-see location for football fans from all over the world.',
    lat: 53.4631,
    lng: -2.2913,
    facts: ['Has a capacity of over 74,000 spectators', 'The stadium opened in 1910'],
    image: IMAGES.old_trafford,
  },
  {
    id: 'etihad_stadium',
    categoryId: 'sports_entertainment',
    title: 'Etihad Stadium',
    description:
      "Manchester City's modern stadium with a futuristic design and interactive tours. The area around the stadium is actively developing as a sports cluster.",
    lat: 53.4831,
    lng: -2.2004,
    facts: [
      'Built for the 2002 Commonwealth Games',
      'One of the most technologically advanced stadiums in Europe',
    ],
    image: IMAGES.etihad_stadium,
  },
  {
    id: 'ao_arena',
    categoryId: 'sports_entertainment',
    title: 'AO Arena',
    description:
      'The largest indoor arena in the UK, hosting world-class concerts, sports shows and major events.',
    lat: 53.4882,
    lng: -2.2446,
    facts: ['Capacity up to 21,000 spectators', 'Over 1 million visitors annually'],
    image: IMAGES.ao_arena,
  },

  {
    id: 'northern_quarter',
    categoryId: 'food_atmosphere',
    title: 'Northern Quarter',
    description:
      "Manchester's most creative district, known for its cafes, vintage shops, murals and alternative culture. An ideal place for walking and discovering.",
    lat: 53.484,
    lng: -2.236,
    facts: ["The city's independent business center", 'Most of the street art is concentrated here'],
    image: IMAGES.northern_quarter,
  },
  {
    id: 'mackie_mayor',
    categoryId: 'food_atmosphere',
    title: 'Mackie Mayor',
    description:
      'A stylish food hall with local cuisine, located in a restored historic building. A great choice for a quick but quality lunch.',
    lat: 53.4846,
    lng: -2.2386,
    facts: ['Buildings over 150 years old', 'Popular place among locals'],
    image: IMAGES.mackie_mayor,
  },
  {
    id: 'curry_mile',
    categoryId: 'food_atmosphere',
    title: 'Curry Mile (Wilmslow Road)',
    description:
      'A famous street with dozens of restaurants serving Indian, Pakistani and Middle Eastern cuisine. A symbol of multicultural Manchester.',
    lat: 53.4523,
    lng: -2.2335,
    facts: [
      'The largest concentration of curry restaurants in Europe',
      'Especially lively in the evening',
    ],
    image: IMAGES.curry_mile,
  },
];

export const getPlaceById = (id: string) => PLACES.find((p) => p.id === id);

export const getPlacesByCategory = (categoryId: PlaceCategoryId) =>
  PLACES.filter((p) => p.categoryId === categoryId);
