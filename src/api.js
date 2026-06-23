const BASE_URL = 'https://pokeapi.co/api/v2';
const TOTAL_POKEMON = 1025;

export const GENERATION_RANGES = {
  'All':      [1, 1025],
  'Gen I':    [1, 151],
  'Gen II':   [152, 251],
  'Gen III':  [252, 386],
  'Gen IV':   [387, 493],
  'Gen V':    [494, 649],
  'Gen VI':   [650, 721],
  'Gen VII':  [722, 809],
  'Gen VIII': [810, 905],
  'Gen IX':   [906, 1025],
};

export function getRandomPokemonId() {
  return Math.floor(Math.random() * TOTAL_POKEMON) + 1;
}

export function getRandomIdForFilter(filter) {
  if (filter.mode === 'generation' && filter.genRange) {
    const [min, max] = filter.genRange;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  if (filter.mode === 'type' && filter.typeIds && filter.typeIds.length > 0) {
    return filter.typeIds[Math.floor(Math.random() * filter.typeIds.length)];
  }
  return getRandomPokemonId();
}

function formatGeneration(genName) {
  const map = {
    'generation-i': 'Generation I', 'generation-ii': 'Generation II',
    'generation-iii': 'Generation III', 'generation-iv': 'Generation IV',
    'generation-v': 'Generation V', 'generation-vi': 'Generation VI',
    'generation-vii': 'Generation VII', 'generation-viii': 'Generation VIII',
    'generation-ix': 'Generation IX',
  };
  return map[genName] || genName;
}

export function formatDisplayName(rawName) {
  return rawName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

const POKEMON_CACHE = new Map();
const IMAGE_CACHE = new Map();

export async function fetchPokemon(id) {
  if (POKEMON_CACHE.has(id)) return await POKEMON_CACHE.get(id);

  const fetchPromise = (async () => {
    const [pokemonRes, speciesRes] = await Promise.all([
      fetch(`${BASE_URL}/pokemon/${id}`),
      fetch(`${BASE_URL}/pokemon-species/${id}`)
    ]);
    if (!pokemonRes.ok || !speciesRes.ok) throw new Error(`Failed to fetch Pokemon #${id}`);
    const [pokemon, species] = await Promise.all([pokemonRes.json(), speciesRes.json()]);

    const genusEntry = species.genera.find(g => g.language.name === 'en');
    const category = genusEntry ? genusEntry.genus : 'Unknown Pokémon';
    const image =
      pokemon.sprites?.other?.['official-artwork']?.front_default ||
      pokemon.sprites?.other?.dream_world?.front_default ||
      pokemon.sprites?.front_default;

    return {
      id: pokemon.id,
      name: formatDisplayName(pokemon.name),
      nameRaw: pokemon.name,
      image,
      generation: formatGeneration(species.generation.name),
      category,
      types: pokemon.types.map(t => t.type.name),
    };
  })();

  POKEMON_CACHE.set(id, fetchPromise);
  
  try {
    return await fetchPromise;
  } catch (err) {
    POKEMON_CACHE.delete(id);
    throw err;
  }
}

/** Preloads an image URL into the browser cache. Returns a promise. */
export function preloadImage(url) {
  if (!url) return Promise.resolve();
  if (IMAGE_CACHE.has(url)) return IMAGE_CACHE.get(url);

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.onload = resolve;
    img.onerror = resolve; // resolve even on error so game never stalls
    img.src = url;
  });
  
  IMAGE_CACHE.set(url, promise);
  return promise;
}

/** Fetches Pokémon data AND preloads its image into the browser cache. */
export async function prefetchPokemon(id) {
  try {
    const data = await fetchPokemon(id);
    if (data.image) await preloadImage(data.image);
  } catch (err) {
    console.error('Prefetch failed', err);
  }
}


export async function fetchAllPokemonNames() {
  const res = await fetch(`${BASE_URL}/pokemon?limit=1025&offset=0`);
  if (!res.ok) throw new Error('Failed to fetch Pokemon names');
  const data = await res.json();
  return data.results.map(p => p.name);
}

export async function fetchTypePool(typeName) {
  const res = await fetch(`${BASE_URL}/type/${typeName}`);
  if (!res.ok) throw new Error(`Failed to fetch type: ${typeName}`);
  const data = await res.json();
  return data.pokemon
    .map(entry => {
      const parts = entry.pokemon.url.split('/').filter(Boolean);
      return parseInt(parts[parts.length - 1], 10);
    })
    .filter(id => id >= 1 && id <= 1025);
}

const LEADERBOARD_KEY = 'whos-that-pokemon-leaderboard';

export function getLeaderboard() {
  try {
    const data = localStorage.getItem(LEADERBOARD_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export function saveScore(name, score) {
  const lb = getLeaderboard();
  lb.push({ name: name.trim() || 'Trainer', score, date: new Date().toISOString() });
  lb.sort((a, b) => b.score - a.score);
  const top10 = lb.slice(0, 10);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(top10));
  return top10;
}
