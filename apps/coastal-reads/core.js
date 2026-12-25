/**
 * CoastalReads: Endless Bookshop — Pure Game Logic
 * Zero DOM or browser API dependencies so Node's built-in test runner can verify everything.
 */

export const GENRES = ['Mystery', 'Romance', 'Sci-Fi', 'Botanical', 'Sea Lore'];

export const TOWNS = [
  { id: 'lighthouse', name: 'Harbor Lighthouse', vibe: 'Salt air, brass bells & foggy horizons.' },
  { id: 'driftwood', name: 'Driftwood Cove', vibe: 'Tidepools, gulls & warm cedar decks.' },
  { id: 'saltmarsh', name: 'Saltmarsh Pier', vibe: 'Lanterns swaying over quiet fishing boats.' },
  { id: 'clifftop', name: 'Clifftop Bakery', vibe: 'Cardamom steam drifting past wild sea oats.' },
];

export const DECOR_ITEMS = [
  { id: 'fairy_lights', name: 'Warm Fairy Lights', cost: 25, desc: 'Golden bulbs strung along the awning.' },
  { id: 'boston_fern', name: 'Potted Sea Fern', cost: 35, desc: 'Lush fronds beside the wagon window.' },
  { id: 'storm_lantern', name: 'Brass Storm Lantern', cost: 50, desc: 'Steady harbour glow for rainy chapters.' },
  { id: 'woven_rug', name: 'Woven Sea Rug', cost: 65, desc: 'Striped blue runner at the wagon steps.' },
  { id: 'shop_cat', name: 'Marmalade the Cat', cost: 85, desc: 'Resident ginger tabby napping on the ledge.' },
];

export const BOOKS = [
  { id: 'b01', title: 'The Saltwater Alibi', author: 'M. Halstead', genre: 'Mystery', mood: 'moody', blurb: 'A harbor clerk finds a watch stopped at high tide. Nobody on the pier remembers the ferry leaving.' },
  { id: 'b02', title: 'Tea for Two at Low Tide', author: 'N. Okafor', genre: 'Romance', mood: 'cozy', blurb: 'Two rival bakers share a storm-shut kitchen overnight. By dawn, only the sourdough recipe is still secret.' },
  { id: 'b03', title: 'Orbital Greenhouse No. 7', author: 'S. Lindholm', genre: 'Sci-Fi', mood: 'dreamy', blurb: 'A lone botanist keeps heirloom figs alive above Mars. Every harvest carries a message from Earth.' },
  { id: 'b04', title: 'Ferns of the Fog Belt', author: 'E. Takahashi', genre: 'Botanical', mood: 'cozy', blurb: 'Hand-inked field notes on moss, kelp, and cliffside flora. Smells faintly of damp pine and quiet mornings.' },
  { id: 'b05', title: 'Letters from the Breakwater', author: 'C. Moreau', genre: 'Sea Lore', mood: 'hopeful', blurb: 'Bottle notes collected over forty winters by a lighthouse keeper. Each one reminds a stranger to keep sailing.' },
  { id: 'b06', title: 'Murder on the 6:15 Skiff', author: 'R. Banerjee', genre: 'Mystery', mood: 'witty', blurb: 'A retired librarian solves a pearl theft before breakfast. Her sharpest clue is a mis-shelved timetable.' },
  { id: 'b07', title: 'Sunlit Glass & Sea Glass', author: 'L. Fernandez', genre: 'Romance', mood: 'hopeful', blurb: 'A marine surveyor trades maps with a stained-glass artist. They rebuild a chapel window piece by sunlit piece.' },
  { id: 'b08', title: 'Clockwork Tide Engines', author: 'D. Kowalski', genre: 'Sci-Fi', mood: 'clever', blurb: 'Coastal engineers build turbines tuned to whale song. Then the ocean starts answering back in binary.' },
  { id: 'b09', title: 'The Pressed-Petal Atlas', author: 'A. Haddad', genre: 'Botanical', mood: 'dreamy', blurb: 'Wildflowers preserved inside century-old railway tickets. Every stem opens a window to another summer.' },
  { id: 'b10', title: 'Old Captain’s Weather Almanac', author: 'T. MacLeod', genre: 'Sea Lore', mood: 'witty', blurb: 'Folklore, barometers, and stubborn advice about clouds. Guaranteed to be right when the gulls agree.' },
  { id: 'b11', title: 'The Missing Chart of Bell Rock', author: 'J. Mensah', genre: 'Mystery', mood: 'clever', blurb: 'Three cartographers inherit identical maps with one island erased. Finding it takes math and steady nerves.' },
  { id: 'b12', title: 'Postcards in Pencil', author: 'H. Sato', genre: 'Romance', mood: 'dreamy', blurb: 'Pen pals swap sketches of rainy balconies for five years. Neither expects to meet in the same bookshop.' },
  { id: 'b13', title: 'Echoes of Europa', author: 'V. Petrov', genre: 'Sci-Fi', mood: 'moody', blurb: 'Sub-ice divers chart glowing caverns beneath a frozen moon. Radio silence turns out to be polite company.' },
  { id: 'b14', title: 'Root & Rainwater', author: 'K. Patel', genre: 'Botanical', mood: 'hopeful', blurb: 'How balcony herbs and window boxes transform gray streets. Practical, warm, and bursting with mint.' },
  { id: 'b15', title: 'Tales of the Lantern Boats', author: 'P. Gallagher', genre: 'Sea Lore', mood: 'cozy', blurb: 'Fireside yarns told by ferry crews during calm anchors. Best read under wool with ginger tea.' },
  { id: 'b16', title: 'The Cinnamon Cipher', author: 'F. Al-Mansoor', genre: 'Mystery', mood: 'cozy', blurb: 'A pastry apprentice decodes spice labels left by her grandmother. The treasure is better than gold.' },
  { id: 'b17', title: 'Second-Hand Hearts', author: 'G. Romano', genre: 'Romance', mood: 'witty', blurb: 'Margin notes inside a battered paperback spark a gentle feud. Returning the book becomes an excuse to stay.' },
  { id: 'b18', title: 'Cloudseeders of Veridian', author: 'I. Novak', genre: 'Sci-Fi', mood: 'hopeful', blurb: 'Sky-pilots steer gentle monsoons to drought-stricken islands. Their hardest mission is saving a single orchard.' },
  { id: 'b19', title: 'Night-Blooming Curiosities', author: 'M. Silva', genre: 'Botanical', mood: 'moody', blurb: 'Essays on moonflowers, silver birch, and twilight gardens. Quietly wondrous from dusk to first light.' },
  { id: 'b20', title: 'Compass & Driftwood', author: 'B. Lindqvist', genre: 'Sea Lore', mood: 'clever', blurb: 'True accounts of clever knots, dead reckoning, and island currents. Reads like a puzzle wrapped in canvas.' },
  { id: 'b21', title: 'The Bell-Tower Key', author: 'O. Wright', genre: 'Mystery', mood: 'dreamy', blurb: 'A sleepwalker leaves brass keys inside library books every full moon. Each key opens a forgotten view.' },
  { id: 'b22', title: 'Bicycles Along the Prom', author: 'E. Costa', genre: 'Romance', mood: 'clever', blurb: 'A crossword setter hides a proposal in the Sunday puzzle. First, someone has to solve 14-Across.' },
  { id: 'b23', title: 'The Tea-Leaf Signal', author: 'Y. Chen', genre: 'Sci-Fi', mood: 'cozy', blurb: 'An interplanetary relay station runs on cast-iron kettles and patience. Aliens love oolong, it turns out.' },
  { id: 'b24', title: 'Wild Thyme & Wits', author: 'R. Dunne', genre: 'Botanical', mood: 'witty', blurb: 'A sharp-tongued gardener reviews stubborn weeds as houseguests. Laugh-out-loud notes for muddy boots.' },
];

export const VILLAGERS = [
  { id: 'v01', name: 'Maren', role: 'Harbor Keeper', genre: 'Mystery', mood: 'moody', clue: 'It is foggy tonight—bring me a moody mystery by the water.' },
  { id: 'v02', name: 'Theo', role: 'Sourdough Baker', genre: 'Romance', mood: 'cozy', clue: 'My ovens are cooling. I want a cozy romance to curl up with.' },
  { id: 'v03', name: 'Priya', role: 'Marine Biologist', genre: 'Sci-Fi', mood: 'dreamy', clue: 'Long shift at the lab—give me dreamy sci-fi among the stars.' },
  { id: 'v04', name: 'Arthur', role: 'Retired Postman', genre: 'Sea Lore', mood: 'cozy', clue: 'Nothing beats cozy sea lore when the rain taps the awning.' },
  { id: 'v05', name: 'Mei', role: 'Watercolor Painter', genre: 'Botanical', mood: 'dreamy', clue: 'Seeking something dreamy and botanical to spark a new sketchbook.' },
  { id: 'v06', name: 'Callum', role: 'Ferry Skipper', genre: 'Mystery', mood: 'witty', clue: 'Give me a witty mystery—something brisk enough for one crossing.' },
  { id: 'v07', name: 'Nadia', role: 'Glassmaker', genre: 'Romance', mood: 'hopeful', clue: 'I want a hopeful romance with warm light and gentle endings.' },
  { id: 'v08', name: 'Tomas', role: 'Clock Repairer', genre: 'Sci-Fi', mood: 'clever', clue: 'I admire clever sci-fi with gears, puzzles, and bright ideas.' },
  { id: 'v09', name: 'Sonia', role: 'Florist', genre: 'Botanical', mood: 'hopeful', clue: 'Anything hopeful and botanical—green shoots make the best stories.' },
  { id: 'v10', name: 'Gideon', role: 'Harbor Master', genre: 'Sea Lore', mood: 'clever', clue: 'Prefer clever sea lore—knots, charts, and sharp navigation.' },
  { id: 'v11', name: 'Lin', role: 'Tea Merchant', genre: 'Mystery', mood: 'cozy', clue: 'Rain calls for a cozy mystery that goes well with roasted oolong.' },
  { id: 'v12', name: 'Samir', role: 'Violinist', genre: 'Romance', mood: 'dreamy', clue: 'Find me a dreamy romance that lingers like a late evening note.' },
  { id: 'v13', name: 'Freya', role: 'Weather Watcher', genre: 'Sea Lore', mood: 'witty', clue: 'I need witty sea lore—barometers always get taken too seriously.' },
  { id: 'v14', name: 'Devon', role: 'Seed Librarian', genre: 'Botanical', mood: 'witty', clue: 'Give me witty botanical writing—bonus points for garden drama.' },
  { id: 'v15', name: 'Kira', role: 'Radio Operator', genre: 'Sci-Fi', mood: 'moody', clue: 'Late night on the tower—moody sci-fi fits the static.' },
  { id: 'v16', name: 'Bram', role: 'Archivist', genre: 'Mystery', mood: 'clever', clue: 'A clever mystery with ciphers or maps will keep me happy all week.' },
  { id: 'v17', name: 'Rosa', role: 'Community Gardener', genre: 'Botanical', mood: 'cozy', clue: 'Looking for a cozy botanical read to flip through beside the fern.' },
  { id: 'v18', name: 'Jules', role: 'Bookbinder', genre: 'Romance', mood: 'witty', clue: 'Something witty with a dash of romance—sharp banter wins.' },
  { id: 'v19', name: 'Ananya', role: 'Astronomer', genre: 'Sci-Fi', mood: 'hopeful', clue: 'I want hopeful sci-fi where strangers help each other thrive.' },
  { id: 'v20', name: 'Owen', role: 'Sailmaker', genre: 'Sea Lore', mood: 'hopeful', clue: 'Bring me hopeful sea lore—good stories keep the sails full.' },
];

export const STORY_DAYS = 12;

export function seededShuffle(items, seed = 1) {
  const copy = [...items];
  let state = (seed >>> 0) || 1;
  const nextRand = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Scores a book recommendation against a villager's genre & mood preference.
 * Zero harsh fail states: cozy loop always gives gentle feedback.
 */
export function scoreRecommendation(book, villager) {
  const genreMatch = book.genre === villager.genre;
  const moodMatch = book.mood === villager.mood;

  if (genreMatch && moodMatch) {
    return {
      tier: 'perfect',
      stars: 3,
      coins: 22,
      hearts: 2,
      message: `${villager.name} beams! Exact ${book.genre} + ${book.mood} match.`,
    };
  }
  if (genreMatch || moodMatch) {
    const matched = genreMatch ? `${book.genre} shelf` : `${book.mood} mood`;
    return {
      tier: 'good',
      stars: 2,
      coins: 12,
      hearts: 1,
      message: `${villager.name} smiles warmly—loved the ${matched}.`,
    };
  }
  return {
    tier: 'miss',
    stars: 1,
    coins: 5,
    hearts: 0,
    message: `${villager.name} chuckles politely and keeps it for a rainy Sunday.`,
  };
}

/**
 * Deals a shelf guaranteed to include at least one exact match for each villager.
 */
export function dealDayRound(day, books = BOOKS, villagers = VILLAGERS, customerCount = 3, shelfSize = 6) {
  const dayVillagers = seededShuffle(villagers, day * 7919 + 17).slice(0, customerCount);
  const chosenIds = new Set();
  const shelf = [];

  // Guarantee a perfect match book on the shelf for each villager
  for (const v of dayVillagers) {
    const match = books.find((b) => b.genre === v.genre && b.mood === v.mood && !chosenIds.has(b.id));
    if (match) {
      chosenIds.add(match.id);
      shelf.push(match);
    }
  }

  const extras = seededShuffle(
    books.filter((b) => !chosenIds.has(b.id)),
    day * 104729 + 31
  );
  for (const b of extras) {
    if (shelf.length >= shelfSize) break;
    shelf.push(b);
  }

  return {
    town: TOWNS[(day - 1) % TOWNS.length],
    villagers: dayVillagers,
    shelf: seededShuffle(shelf, day * 3571 + 7),
  };
}

export function createInitialState() {
  return {
    day: 1,
    coins: 20,
    hearts: 0,
    servedTotal: 0,
    perfectMatches: 0,
    unlockedDecor: [],
    endlessUnlocked: false,
  };
}

export function purchaseDecor(state, decorId) {
  const item = DECOR_ITEMS.find((d) => d.id === decorId);
  if (!item) {
    return { state, ok: false, reason: 'Decor item not found.' };
  }
  if (state.unlockedDecor.includes(decorId)) {
    return { state, ok: false, reason: 'Already placed in your wagon.' };
  }
  if (state.coins < item.cost) {
    return { state, ok: false, reason: `Need ${item.cost - state.coins} more coins.` };
  }
  return {
    ok: true,
    item,
    state: {
      ...state,
      coins: state.coins - item.cost,
      unlockedDecor: [...state.unlockedDecor, decorId],
    },
  };
}

export function advanceDay(state) {
  const nextDay = state.day + 1;
  return {
    ...state,
    day: nextDay,
    endlessUnlocked: state.endlessUnlocked || nextDay > STORY_DAYS,
  };
}
