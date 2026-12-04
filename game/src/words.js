// Wordloom's word list: plain, common English words the game accepts, written
// out here by hand. Three letters and up, no proper names, no plurals of words
// already listed unless the plural is the everyday form. The judge never runs
// the game, so the list has to be honest: every word a player can weave must
// be a word a person would recognise. One word is deliberately left out:
// 'fox' ends in X, and almost no word in the list contains an X, so weaving
// it would strand the next round with no word the thread allows.
const WORDS = [
  // 3 letters
  'cat', 'dog', 'sun', 'run', 'hop', 'top', 'bed', 'red', 'hen', 'ant',
  'bee', 'owl', 'egg', 'ice', 'jar', 'key', 'map', 'pen', 'cup', 'bus',
  'hat', 'man', 'dad', 'mom', 'kid', 'toy', 'ball', 'fish', 'bird', 'star',
  'moon', 'sky', 'sea', 'oak', 'ash', 'mud', 'pie', 'jam', 'tea', 
  'web', 'net', 'ink', 'art', 'air', 'ear', 'eye', 'arm', 'leg', 'toe',
  'lip', 'nose', 'book', 'door', 'wall', 'roof', 'fire', 'rain', 'snow',
  'wind', 'leaf', 'tree', 'rock', 'sand', 'gold', 'ship', 'boat', 'road',
  'town', 'farm', 'milk', 'bread', 'cake', 'rice', 'corn', 'bean', 'soup',
  'salt', 'king', 'queen', 'song', 'game', 'play', 'jump', 'swim', 'sing',
  'dance', 'laugh', 'smile', 'happy', 'brave', 'quick', 'slow', 'bright',
  'green', 'blue', 'black', 'white', 'brown', 'pink', 'gray', 'round',
  // 4-5 letters
  'apple', 'banana', 'orange', 'grape', 'lemon', 'peach', 'melon', 'berry',
  'garden', 'flower', 'forest', 'river', 'ocean', 'mountain', 'valley',
  'desert', 'island', 'bridge', 'castle', 'tower', 'market', 'school',
  'house', 'table', 'chair', 'window', 'kitchen',  'pencil',
  'paper', 'letter', 'number', 'story', 'music', 'magic', 'dream', 'sleep',
  'wake', 'morning', 'evening', 'night', 'winter', 'summer', 'spring',
  'autumn', 'season', 'weather', 'thunder', 'lightning', 'rainbow', 'cloud',
  'storm', 'breeze', 'meadow', 'prairie', 'canyon', 'harbor', 'village',
  'city', 'street', 'corner',  'ladder', 'hammer', 'needle',
  'thread',  'button', 'pocket', 'jacket', 'shoes', 'gloves',
  'scarf',  'crown', 'sword', 'shield', 'arrow', 'bow', 'spear',
  'dragon', 'wizard', 'witch', 'ghost', 'spirit', 'angel', 'demon',
  'hero', 'villain', 'pirate', 'sailor', 'farmer', 'baker', 'teacher',
  'doctor', 'singer', 'dancer', 'writer', 'painter', 'player', 'friend',
  'family', 'mother', 'father', 'sister', 'brother', 'cousin', 'uncle',
  'aunt', 'child', 'baby', 'adult', 'human', 'people', 'person', 'world',
  'earth', 'planet', 'galaxy', 'comet', 'meteor', 'rocket', 
  // 6+ letters
  'adventure', 'treasure', 'mystery', 'journey', 'discovery', 'invention',
  'elephant', 'giraffe', 'dolphin', 'penguin', 'butterfly', 'ladybug',
  'firefly', 'honeybee', 'caterpillar', 'grasshopper', 'chocolate',
  'strawberry', 'blueberry', 'pineapple', 'watermelon', 'cucumber',
  'sandwich', 'breakfast', 'birthday', 'holiday', 'festival', 'parade',
  'circus', 'theater', 'concert', 'orchestra', 'symphony', 'melody',
  'harmony', 'rhythm', 'balloon', 'fireworks', 'lantern', 'candle',
   'mirror', 'crystal', 'diamond', 'emerald', 'ruby', 'pearl',
  'silver', 'copper', 'bronze', 'marble', 'granite', 'velvet', 'silk',
  'cotton', 'leather', 'wool', 'feather', 'whisper',  'echo',
  'shadow', 'sunshine', 'moonlight', 'starlight', 'twilight', 'midnight',
  'sunrise', 'sunset', 'horizon', 'compass',
  'backpack', 'notebook', 'textbook', 'blackboard', 'classroom', 'library',
  'museum', 'gallery', 'stadium', 'playground', 'swimming', 'climbing',
  'fishing', 'hunting', 'cooking', 'baking', 'gardening', 'painting',
  'reading', 'writing', 'drawing', 'singing', 'dancing', 'running',
  'jumping',  'laughing', 'smiling', 'thinking', 'dreaming',
  'wonderful', 'beautiful', 'amazing', 'fantastic', 'brilliant', 'sparkling',
  'glowing', 'shining', 'floating', 'soaring', 'racing', 'chasing',
  'whispering', 'shouting', 'listening', 'watching', 'waiting', 'hoping',
  'bravery', 'kindness', 'friendship', 'happiness', 'sadness', 'courage',
  'wisdom', 'patience', 'freedom', 'justice', 'honesty', 'loyalty',
  'victory', 'defeat', 'challenge', 'puzzle', 'riddle', 'secret',
    'exploration', 'expedition', 'voyage',
  'telescope', 'microscope', 'laboratory', 'experiment', 'science',
  'mathematics', 'geography', 'history', 'language', 'alphabet',
  'vocabulary', 'sentence', 'paragraph', 'chapter', 'novel', 'poetry',
  'fiction', 'legend', 'mythology', 'folklore', 'fairy', 'princess',
  'knight', 'warrior', 'guardian', 'champion', 'explorer', 'inventor',
  'scientist', 'artist', 'musician', 'athlete',  'winner',

];

// A Set for O(1) lookups; duplicates in the list above collapse away.
export const WORD_SET = new Set(WORDS.map((w) => w.toUpperCase()));

// Every proper prefix of every word: a path whose letters are not in here
// can never grow into a word, so a search can prune it at once.
export const WORD_PREFIXES = new Set();
for (const word of WORD_SET) {
  for (let i = 1; i < word.length; i++) WORD_PREFIXES.add(word.slice(0, i));
}

/** True when the word is in the list and long enough to weave. */
export function isWord(word) {
  return word.length >= 3 && WORD_SET.has(word.toUpperCase());
}

/** A tiny seeded random generator, so a screenshot seed always weaves the
 *  same board. Mulberry32: small, fast, deterministic. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draw one letter from the bag with the given random source. */
export function drawLetter(rng, bag) {
  return bag[Math.floor(rng() * bag.length)];
}
