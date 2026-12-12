export interface Guide {
  id: string;
  title: string;
  summary: string;
  category: 'Getting started' | 'Techniques' | 'Care' | 'Troubleshooting';
  readMins: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  heroSpecies: string;
  related: string[];
  sections: { heading: string; body: string; bullets?: string[] }[];
}

export const GUIDES: Guide[] = [
  {
    id: 'germinating-tropical-seeds',
    title: 'Germinating tropical seeds',
    summary: 'Why freshness matters, and how to give recalcitrant seeds the warmth and moisture they crave.',
    category: 'Getting started', readMins: 6, level: 'Beginner', heroSpecies: 'papaya',
    related: ['rambutan', 'mangosteen', 'cacao', 'papaya'],
    sections: [
      { heading: 'Fresh is everything', body: 'Many tropical seeds are "recalcitrant": they cannot survive drying and lose viability within days or weeks. Rambutan, mangosteen, durian and cacao seeds should be sown the same week the fruit is eaten.' },
      { heading: 'The baggie method', body: 'Wrap cleaned seeds in a barely damp paper towel, seal in a zip bag and keep at 26–30 °C. Check every few days and pot each seed as soon as a root appears.', bullets: ['Remove all pulp to prevent mould', 'Label bags with species and date', 'Use a seedling heat mat for steady warmth'] },
      { heading: 'Potting up', body: 'Use deep pots for tap-rooted species such as mangosteen and jackfruit. A light mix of coir, perlite and a little compost gives the young roots air and moisture.' },
      { heading: 'Light and humidity', body: 'Keep seedlings in bright, indirect light under a humidity dome. Vent daily and remove the cover gradually over two weeks to harden them off.' },
    ],
  },
  {
    id: 'soil-mixes',
    title: 'Perfect soil mixes for exotics',
    summary: 'Three proven recipes: airy acid mix, cactus blend and rich tropical loam.',
    category: 'Care', readMins: 5, level: 'Beginner', heroSpecies: 'jabuticaba',
    related: ['miracle-fruit', 'dragon-fruit', 'jabuticaba'],
    sections: [
      { heading: 'Airy acid mix', body: 'For miracle fruit, mangosteen, rambutan and jabuticaba.', bullets: ['40% peat or coir', '30% fine pine bark', '30% perlite', 'A handful of worm castings'] },
      { heading: 'Cactus blend', body: 'For dragon fruit and other epiphytic cacti that hate wet feet.', bullets: ['40% potting soil', '30% pumice or perlite', '20% coarse sand', '10% compost'] },
      { heading: 'Rich tropical loam', body: 'For mango, papaya, jackfruit, soursop and other vigorous growers in large containers or the ground.', bullets: ['50% quality garden loam', '30% compost', '20% perlite or bark'] },
      { heading: 'Checking pH', body: 'An inexpensive pH meter avoids most nutrient problems. Acid-lovers show yellow leaves with green veins (iron chlorosis) when the pH drifts too high.' },
    ],
  },
  {
    id: 'hand-pollination',
    title: 'Hand pollination masterclass',
    summary: 'Boost yields of dragon fruit, cherimoya and passion fruit with a brush and good timing.',
    category: 'Techniques', readMins: 7, level: 'Intermediate', heroSpecies: 'dragon-fruit',
    related: ['dragon-fruit', 'cherimoya', 'passion-fruit', 'cacao'],
    sections: [
      { heading: 'Dragon fruit at night', body: 'Flowers open after dusk and close by morning. Between 8 pm and midnight, collect pollen from the anthers with a soft brush and dab it onto the large, many-armed stigma. Cross-pollinate between varieties for bigger fruit.' },
      { heading: 'Cherimoya\'s two-day dance', body: 'Cherimoya flowers open female first, then male. In the afternoon collect pollen from male-phase flowers into a small jar; next morning, brush it into female-phase flowers, which are only half open.' },
      { heading: 'Passion fruit', body: 'Carpenter bees are the natural pollinators. If they are absent, transfer pollen from the anthers to the three stigmas around midday while the flower is fully open.' },
      { heading: 'Record your results', body: 'Use the Botany care log to record every pollination. You will learn which timing gives the best fruit set in your garden.' },
    ],
  },
  {
    id: 'container-growing',
    title: 'Growing exotics in containers',
    summary: 'Turn a balcony or conservatory into a tropical orchard with the right pots and varieties.',
    category: 'Getting started', readMins: 6, level: 'Beginner', heroSpecies: 'miracle-fruit',
    related: ['miracle-fruit', 'jabuticaba', 'finger-lime', 'mango', 'acerola'],
    sections: [
      { heading: 'Choose container-friendly species', body: 'Jabuticaba, miracle fruit, acerola, finger lime, dwarf mangoes and dragon fruit all crop happily in pots. Use the "Container friendly" filter in the encyclopedia.' },
      { heading: 'Pot size and material', body: 'Start small and pot up one size at a time. Fabric pots air-prune roots and prevent circling; terracotta dries quickly and suits cacti.' },
      { heading: 'Feeding in pots', body: 'Nutrients wash out of containers fast. Use slow-release granules plus a diluted liquid feed every two to four weeks in the growing season.' },
      { heading: 'Moving indoors', body: 'Bring tender species inside before nights drop below 10 °C. Acclimatise them over a week to avoid leaf drop.' },
    ],
  },
  {
    id: 'overwintering',
    title: 'Overwintering tropical plants',
    summary: 'Keep tender exotics alive and happy through cold, dark months.',
    category: 'Care', readMins: 5, level: 'Intermediate', heroSpecies: 'mangosteen',
    related: ['mangosteen', 'cacao', 'durian', 'salak'],
    sections: [
      { heading: 'Know your minimums', body: 'Every species profile lists a minimum temperature. Mangosteen, durian and cacao need 12–15 °C or more; feijoa shrugs off frost.' },
      { heading: 'Light is the bottleneck', body: 'A south-facing window or a full-spectrum LED grow light for 12 hours a day prevents leggy growth and leaf drop.' },
      { heading: 'Water less, mist more', body: 'Growth slows in winter, so let the surface dry more between waterings. Raise humidity with a humidifier or pebble trays, as central heating dries the air.' },
      { heading: 'Pause the feeding', body: 'Stop fertilizing from late autumn until new growth appears in spring.' },
    ],
  },
  {
    id: 'pest-management',
    title: 'Natural pest management',
    summary: 'Identify and gently control mealybugs, scale, mites and fruit flies.',
    category: 'Troubleshooting', readMins: 8, level: 'Intermediate', heroSpecies: 'guava',
    related: ['guava', 'soursop', 'finger-lime'],
    sections: [
      { heading: 'Inspect weekly', body: 'Check leaf undersides and stem joints every time you water. Catching pests early is the most effective control.' },
      { heading: 'Mealybugs and scale', body: 'Dab with a cotton bud dipped in rubbing alcohol, then spray with insecticidal soap or neem oil every 7 days for three weeks.' },
      { heading: 'Spider mites', body: 'Thrive in dry indoor air. Rinse leaves, raise humidity and introduce predatory mites for persistent cases.' },
      { heading: 'Fruit flies', body: 'Bag developing fruit with organza bags and collect fallen fruit promptly to break the breeding cycle.' },
    ],
  },
  {
    id: 'pruning-for-fruit',
    title: 'Pruning for fruit, not just shape',
    summary: 'Where each species carries its flowers and how to prune to maximise them.',
    category: 'Techniques', readMins: 6, level: 'Advanced', heroSpecies: 'lychee',
    related: ['lychee', 'passion-fruit', 'guava', 'tamarillo'],
    sections: [
      { heading: 'Know where fruit forms', body: 'Lychee and longan flower on new terminal growth; guava fruits on current season\'s wood; jabuticaba and jackfruit flower directly from the trunk.' },
      { heading: 'Timing', body: 'Prune most evergreen fruit trees right after harvest, giving them a full season to grow new fruiting wood.' },
      { heading: 'Keep it reachable', body: 'Regular tip-pruning keeps large trees like mango and rambutan at a harvestable 3–4 m.' },
      { heading: 'Clean cuts', body: 'Sterilise tools between plants to avoid spreading disease, and cut just above an outward-facing node.' },
    ],
  },
  {
    id: 'harvest-and-ripening',
    title: 'Harvesting & ripening guide',
    summary: 'Which fruit ripens on the counter, which never will, and how to tell when it\'s ready.',
    category: 'Care', readMins: 5, level: 'Beginner', heroSpecies: 'mango',
    related: ['mango', 'cherimoya', 'lychee', 'rambutan', 'mamey-sapote'],
    sections: [
      { heading: 'Climacteric fruit', body: 'Mango, papaya, cherimoya, soursop, sapodilla and mamey continue to ripen after picking. Harvest when mature and let them soften indoors.' },
      { heading: 'Non-climacteric fruit', body: 'Lychee, longan, rambutan, jabuticaba and dragon fruit do not improve after picking. Wait for full colour and taste one first.' },
      { heading: 'Track your harvests', body: 'Log every harvest in Botany to compare yields between seasons and plants. Ratings help you remember which picks were best.' },
    ],
  },
];

export const guideById = (id: string) => GUIDES.find((g) => g.id === id);
