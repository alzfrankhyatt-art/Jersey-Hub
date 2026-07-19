export interface Review {
  id: string;
  name: string;
  rating: number;
  date: string;
  text: string;
}

export interface Jersey {
  id: string;
  name: string;
  club?: string;
  nationalTeam?: string;
  season: string;
  year: number;
  category: 'club' | 'national';
  competition?: string;
  type: 'home' | 'away' | 'third' | 'goalkeeper' | 'special';
  player?: string;
  description: string;
  price: number;           // in DZD
  originalPrice?: number;  // if on sale
  brand: string;
  league?: string;
  images: string[];
  sizes: {
    S: 'in_stock' | 'low_stock' | 'out_of_stock';
    M: 'in_stock' | 'low_stock' | 'out_of_stock';
    L: 'in_stock' | 'low_stock' | 'out_of_stock';
    XL: 'in_stock' | 'low_stock' | 'out_of_stock';
    XXL: 'in_stock' | 'low_stock' | 'out_of_stock';
  };
  rating: number;
  reviews: Review[];
  tags: string[];
  isBestseller?: boolean;
  isNew?: boolean;
  isLimitedEdition?: boolean;
  isFeatured?: boolean;
}

// Deterministic PRNG — seed-based, always positive
class PRNG {
  private seed: number;
  constructor(seed: string) {
    let h = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    this.seed = h || 1;
  }
  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  range(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  choice<T>(array: readonly T[]): T {
    return array[Math.floor(this.next() * array.length)];
  }
  bool(probability = 0.5): boolean {
    return this.next() < probability;
  }
}

// Clubs with brands and leagues
const clubs: Array<{ name: string; brand: string; league: string }> = [
  { name: 'Real Madrid',        brand: 'Adidas',     league: 'La Liga' },
  { name: 'FC Barcelona',       brand: 'Nike',        league: 'La Liga' },
  { name: 'Atletico Madrid',    brand: 'Nike',        league: 'La Liga' },
  { name: 'Manchester United',  brand: 'Adidas',     league: 'Premier League' },
  { name: 'Liverpool FC',       brand: 'Nike',        league: 'Premier League' },
  { name: 'Chelsea FC',         brand: 'Nike',        league: 'Premier League' },
  { name: 'Arsenal FC',         brand: 'Adidas',     league: 'Premier League' },
  { name: 'Manchester City',    brand: 'Puma',        league: 'Premier League' },
  { name: 'Tottenham Hotspur',  brand: 'Nike',        league: 'Premier League' },
  { name: 'AC Milan',           brand: 'Puma',        league: 'Serie A' },
  { name: 'Inter Milan',        brand: 'Nike',        league: 'Serie A' },
  { name: 'Juventus',           brand: 'Adidas',     league: 'Serie A' },
  { name: 'AS Roma',            brand: 'New Balance', league: 'Serie A' },
  { name: 'Bayern Munich',      brand: 'Adidas',     league: 'Bundesliga' },
  { name: 'Borussia Dortmund',  brand: 'Puma',        league: 'Bundesliga' },
  { name: 'PSG',                brand: 'Nike',        league: 'Ligue 1' },
  { name: 'Ajax',               brand: 'Adidas',     league: 'Eredivisie' },
  { name: 'Porto',              brand: 'New Balance', league: 'Primeira Liga' },
  { name: 'Al Nassr',           brand: 'Puma',        league: 'Saudi Pro League' },
  { name: 'Al Hilal',           brand: 'Adidas',     league: 'Saudi Pro League' },
  { name: 'Galatasaray',        brand: 'Nike',        league: 'Süper Lig' },
  { name: 'Fenerbahçe',         brand: 'Puma',        league: 'Süper Lig' },
];

const nationalComps: Array<{ comp: string; years: number[]; teams: Array<{ name: string; brand: string }> }> = [
  {
    comp: 'World Cup',
    years: [2002, 2006, 2010, 2014, 2018, 2022, 2026],
    teams: [
      { name: 'Brazil',       brand: 'Nike' },
      { name: 'Argentina',    brand: 'Adidas' },
      { name: 'France',       brand: 'Nike' },
      { name: 'Spain',        brand: 'Adidas' },
      { name: 'Germany',      brand: 'Adidas' },
      { name: 'Italy',        brand: 'Puma' },
      { name: 'Portugal',     brand: 'Nike' },
      { name: 'England',      brand: 'Nike' },
      { name: 'Netherlands',  brand: 'Nike' },
      { name: 'Belgium',      brand: 'Adidas' },
      { name: 'Croatia',      brand: 'Nike' },
      { name: 'Morocco',      brand: 'Puma' },
      { name: 'Algeria',      brand: 'Adidas' },
      { name: 'Japan',        brand: 'Adidas' },
      { name: 'South Korea',  brand: 'Nike' },
      { name: 'Egypt',        brand: 'Nike' },
    ],
  },
  {
    comp: 'Euro',
    years: [2000, 2004, 2008, 2012, 2016, 2020, 2024],
    teams: [
      { name: 'France',      brand: 'Nike' },
      { name: 'Spain',       brand: 'Adidas' },
      { name: 'Germany',     brand: 'Adidas' },
      { name: 'Italy',       brand: 'Puma' },
      { name: 'Portugal',    brand: 'Nike' },
      { name: 'England',     brand: 'Nike' },
      { name: 'Netherlands', brand: 'Nike' },
      { name: 'Belgium',     brand: 'Adidas' },
      { name: 'Croatia',     brand: 'Nike' },
      { name: 'Turkey',      brand: 'Nike' },
    ],
  },
  {
    comp: 'Copa América',
    years: [2001, 2004, 2007, 2011, 2015, 2016, 2019, 2021, 2024],
    teams: [
      { name: 'Brazil',    brand: 'Nike' },
      { name: 'Argentina', brand: 'Adidas' },
      { name: 'Uruguay',   brand: 'Puma' },
      { name: 'Colombia',  brand: 'Adidas' },
      { name: 'Chile',     brand: 'Adidas' },
      { name: 'Mexico',    brand: 'Adidas' },
    ],
  },
  {
    comp: 'AFCON',
    years: [2002, 2004, 2006, 2008, 2010, 2012, 2013, 2015, 2017, 2019, 2021, 2023],
    teams: [
      { name: 'Algeria',     brand: 'Adidas' },
      { name: 'Morocco',     brand: 'Puma' },
      { name: 'Egypt',       brand: 'Nike' },
      { name: 'Senegal',     brand: 'Nike' },
      { name: 'Ivory Coast', brand: 'Puma' },
      { name: 'Cameroon',    brand: 'Le Coq Sportif' },
      { name: 'Nigeria',     brand: 'Nike' },
      { name: 'Ghana',       brand: 'Puma' },
    ],
  },
  {
    comp: 'Asian Cup',
    years: [2000, 2004, 2007, 2011, 2015, 2019, 2023],
    teams: [
      { name: 'Japan',       brand: 'Adidas' },
      { name: 'South Korea', brand: 'Nike' },
      { name: 'Iran',        brand: 'Puma' },
      { name: 'Saudi Arabia', brand: 'Adidas' },
      { name: 'Australia',   brand: 'Nike' },
      { name: 'Qatar',       brand: 'Nike' },
    ],
  },
  {
    comp: 'Champions League',
    years: [2000, 2002, 2005, 2008, 2012, 2014, 2016, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    teams: [
      { name: 'Real Madrid',       brand: 'Adidas' },
      { name: 'FC Barcelona',      brand: 'Nike' },
      { name: 'Liverpool FC',      brand: 'Nike' },
      { name: 'Manchester United', brand: 'Adidas' },
      { name: 'Chelsea FC',        brand: 'Nike' },
      { name: 'Bayern Munich',     brand: 'Adidas' },
      { name: 'Juventus',          brand: 'Adidas' },
      { name: 'AC Milan',          brand: 'Puma' },
      { name: 'Inter Milan',       brand: 'Nike' },
      { name: 'PSG',               brand: 'Nike' },
      { name: 'Manchester City',   brand: 'Puma' },
      { name: 'Ajax',              brand: 'Adidas' },
      { name: 'Borussia Dortmund', brand: 'Puma' },
    ],
  },
  {
    comp: 'Europa League',
    years: [2010, 2012, 2014, 2016, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    teams: [
      { name: 'Arsenal FC',        brand: 'Adidas' },
      { name: 'Chelsea FC',        brand: 'Nike' },
      { name: 'Atletico Madrid',   brand: 'Nike' },
      { name: 'Ajax',              brand: 'Adidas' },
      { name: 'Porto',             brand: 'New Balance' },
      { name: 'AS Roma',           brand: 'New Balance' },
      { name: 'Galatasaray',       brand: 'Nike' },
    ],
  },
];

const playersMap: Record<string, string[]> = {
  'Real Madrid': ['Zidane', 'Ronaldo Nazario', 'Raul', 'C. Ronaldo', 'Modric', 'Benzema', 'Vinicius Jr', 'Bale'],
  'FC Barcelona': ['Ronaldinho', 'Messi', 'Xavi', 'Iniesta', 'Neymar', 'Pedri', 'Suarez'],
  'Manchester United': ['Beckham', 'Giggs', 'Rooney', 'C. Ronaldo', 'Cantona', 'Rashford', 'Scholes', 'Keane'],
  'Liverpool FC': ['Gerrard', 'Suarez', 'Salah', 'Firmino', 'Mane', 'Torres', 'Owen'],
  'Chelsea FC': ['Lampard', 'Terry', 'Drogba', 'Hazard', 'Zola'],
  'Arsenal FC': ['Henry', 'Bergkamp', 'Vieira', 'Pires', 'Fabregas'],
  'Manchester City': ['De Bruyne', 'Aguero', 'Silva', 'Haaland'],
  'Bayern Munich': ['Robben', 'Ribery', 'Muller', 'Lewandowski', 'Kahn'],
  'PSG': ['Mbappe', 'Neymar', 'Ibrahimovic', 'Cavani'],
  'Juventus': ['Del Piero', 'Pirlo', 'Buffon', 'Tevez', 'Dybala', 'Ronaldo'],
  'AC Milan': ['Shevchenko', 'Kaka', 'Pirlo', 'Maldini', 'Inzaghi'],
  'Inter Milan': ['Zanetti', 'Ronaldo', 'Ibrahimovic', 'Sneijder'],
  'Borussia Dortmund': ['Reus', 'Lewandowski', 'Haaland', 'Dembele'],
  'Brazil': ['Ronaldo', 'Ronaldinho', 'Kaka', 'Neymar', 'Vinicius Jr', 'Rivaldo'],
  'Argentina': ['Messi', 'Batistuta', 'Di Maria', 'Aguero', 'Riquelme'],
  'France': ['Zidane', 'Henry', 'Mbappe', 'Griezmann', 'Ribery'],
  'Portugal': ['Figo', 'Rui Costa', 'C. Ronaldo', 'Bernardo Silva', 'Joao Felix'],
  'Spain': ['Xavi', 'Iniesta', 'Villa', 'Torres', 'Raul', 'Fabregas'],
  'Germany': ['Klose', 'Muller', 'Ballack', 'Lahm', 'Neuer'],
  'Italy': ['Totti', 'Del Piero', 'Pirlo', 'Buffon', 'Maldini'],
  'England': ['Beckham', 'Owen', 'Rooney', 'Gerrard', 'Lampard', 'Kane'],
  'Algeria': ['Mahrez', 'Bennacer', 'Feghouli', 'Mbolhi', 'Slimani'],
  'Morocco': ['Hakimi', 'Ziyech', 'Bounou', 'En-Nesyri'],
};

const reviewTexts = [
  "قميص رائع، الجودة ممتازة والتفاصيل دقيقة جداً.",
  "وصل بسرعة وكان التغليف محترماً. جميل جداً.",
  "حلم تحقق، من أجمل الإضافات لمجموعتي.",
  "الجودة تتجاوز التوقعات. بالتأكيد سأعود للشراء.",
  "Absolutely beautiful kit. The detailing is perfect.",
  "Fits exactly as expected. Premium material.",
  "A must-have for any collector. Condition is immaculate.",
  "Fast delivery and outstanding quality. Very happy!",
  "Brings back so many memories from a golden era.",
  "Grail acquired. Thank you Generations Kits!",
  "Stunning kit. Might buy the home one too.",
  "إضافة رائعة لمجموعتي، المقاس تماماً كما هو مذكور.",
];

const reviewerNames = [
  "Ahmed B.", "Mohamed K.", "Omar T.", "Karim N.", "Yacine M.",
  "Alex R.", "David S.", "James L.", "Michael B.", "Leo F.",
  "خالد م.", "بلال ع.", "سامي ر.",
];

function makeReview(prng: PRNG): Review {
  const y = 2020 + prng.range(0, 4);
  const mo = String(prng.range(1, 12)).padStart(2, '0');
  const d = String(prng.range(1, 28)).padStart(2, '0');
  return {
    id: `rev-${prng.range(10000, 99999)}`,
    name: prng.choice(reviewerNames),
    rating: prng.range(4, 5),
    date: `${y}-${mo}-${d}`,
    text: prng.choice(reviewTexts),
  };
}

function makeStock(prng: PRNG) {
  const o = ['in_stock', 'low_stock', 'out_of_stock'] as const;
  return {
    S:   prng.bool(0.6) ? 'in_stock' : prng.choice(o),
    M:   prng.bool(0.8) ? 'in_stock' : prng.choice(o),
    L:   prng.bool(0.8) ? 'in_stock' : prng.choice(o),
    XL:  prng.bool(0.6) ? 'in_stock' : prng.choice(o),
    XXL: prng.bool(0.3) ? 'in_stock' : (prng.bool(0.5) ? 'low_stock' : 'out_of_stock'),
  };
}

function generateJerseys(): Jersey[] {
  const list: Jersey[] = [];

  // Club jerseys — 2000–2026
  clubs.forEach(({ name: club, brand, league }) => {
    for (let year = 2000; year <= 2026; year++) {
      const season = `${year}/${String(year + 1).slice(2)}`;

      // HOME
      const hp = new PRNG(`${club}-${year}-home`);
      const homeId = `${club.replace(/\s+/g, '-').toLowerCase()}-home-${year}`;
      const homePrice = hp.range(4500, 12000);
      const homeOnSale = hp.bool(0.25);
      const playerChoices = playersMap[club] || [];
      const player = playerChoices.length && hp.bool(0.6) ? hp.choice(playerChoices) : undefined;

      list.push({
        id: homeId,
        name: `${club} Home ${season}`,
        club,
        season,
        year,
        category: 'club',
        type: 'home',
        brand,
        league,
        player,
        description: `Official home kit for ${club} — ${season} season. A piece of football history crafted with premium fabric and iconic design.`,
        price: homeOnSale ? Math.round(homePrice * 0.8) : homePrice,
        originalPrice: homeOnSale ? homePrice : undefined,
        images: [
          `https://picsum.photos/seed/${homeId}-a/400/500`,
          `https://picsum.photos/seed/${homeId}-b/400/500`,
          `https://picsum.photos/seed/${homeId}-c/400/500`,
        ],
        sizes: makeStock(hp),
        rating: 4 + hp.next() * 0.9,
        reviews: [makeReview(hp), makeReview(hp), makeReview(hp)],
        tags: [club.toLowerCase(), brand.toLowerCase(), league.toLowerCase(), 'home', season, String(year), 'club'],
        isBestseller: hp.bool(0.15),
        isNew: year >= 2024 && hp.bool(0.4),
        isLimitedEdition: hp.bool(0.08),
        isFeatured: hp.bool(0.1),
      });

      // AWAY (every 2 years)
      if (year % 2 === 0) {
        const ap = new PRNG(`${club}-${year}-away`);
        const awayId = `${club.replace(/\s+/g, '-').toLowerCase()}-away-${year}`;
        const awayPrice = ap.range(4500, 11000);
        const awayOnSale = ap.bool(0.2);

        list.push({
          id: awayId,
          name: `${club} Away ${season}`,
          club,
          season,
          year,
          category: 'club',
          type: 'away',
          brand,
          league,
          player,
          description: `Official away kit for ${club} — ${season} season. A classic alternate design beloved by true supporters.`,
          price: awayOnSale ? Math.round(awayPrice * 0.8) : awayPrice,
          originalPrice: awayOnSale ? awayPrice : undefined,
          images: [
            `https://picsum.photos/seed/${awayId}-a/400/500`,
            `https://picsum.photos/seed/${awayId}-b/400/500`,
          ],
          sizes: makeStock(ap),
          rating: 4 + ap.next() * 0.9,
          reviews: [makeReview(ap), makeReview(ap)],
          tags: [club.toLowerCase(), brand.toLowerCase(), league.toLowerCase(), 'away', season, String(year), 'club'],
          isBestseller: ap.bool(0.1),
          isNew: year >= 2024 && ap.bool(0.4),
          isLimitedEdition: ap.bool(0.06),
          isFeatured: ap.bool(0.08),
        });
      }

      // THIRD (every 3 years, select clubs)
      if (year % 3 === 0 && ['Real Madrid', 'FC Barcelona', 'Manchester United', 'Liverpool FC', 'Bayern Munich', 'PSG', 'Juventus', 'Manchester City'].includes(club)) {
        const tp = new PRNG(`${club}-${year}-third`);
        const thirdId = `${club.replace(/\s+/g, '-').toLowerCase()}-third-${year}`;
        const thirdPrice = tp.range(4800, 11500);

        list.push({
          id: thirdId,
          name: `${club} Third ${season}`,
          club,
          season,
          year,
          category: 'club',
          type: 'third',
          brand,
          league,
          player,
          description: `Third kit for ${club} — ${season}. Often the most creative design of the season, a collector's must-have.`,
          price: thirdPrice,
          images: [
            `https://picsum.photos/seed/${thirdId}-a/400/500`,
            `https://picsum.photos/seed/${thirdId}-b/400/500`,
          ],
          sizes: makeStock(tp),
          rating: 4 + tp.next() * 0.9,
          reviews: [makeReview(tp), makeReview(tp)],
          tags: [club.toLowerCase(), brand.toLowerCase(), league.toLowerCase(), 'third', season, String(year), 'club'],
          isLimitedEdition: tp.bool(0.2),
          isFeatured: tp.bool(0.12),
        });
      }
    }
  });

  // National & Tournament jerseys
  nationalComps.forEach(({ comp, years, teams }) => {
    years.forEach(year => {
      teams.forEach(({ name: team, brand }) => {
        const p = new PRNG(`${team}-${comp}-${year}`);
        const id = `${team.replace(/\s+/g, '-').toLowerCase()}-${comp.replace(/\s+/g, '-').toLowerCase()}-${year}`;
        const price = p.range(5000, 15000);
        const onSale = p.bool(0.2);
        const players = playersMap[team] || [];
        const player = players.length && p.bool(0.7) ? p.choice(players) : undefined;

        list.push({
          id,
          name: `${team} ${year} ${comp}`,
          nationalTeam: team,
          season: String(year),
          year,
          category: 'national',
          competition: comp,
          type: 'home',
          brand,
          player,
          description: `The iconic ${team} national team shirt worn during the ${year} ${comp}. A tournament classic and a cornerstone of any collection.`,
          price: onSale ? Math.round(price * 0.8) : price,
          originalPrice: onSale ? price : undefined,
          images: [
            `https://picsum.photos/seed/${id}-a/400/500`,
            `https://picsum.photos/seed/${id}-b/400/500`,
            `https://picsum.photos/seed/${id}-c/400/500`,
          ],
          sizes: makeStock(p),
          rating: 4.2 + p.next() * 0.75,
          reviews: [makeReview(p), makeReview(p), makeReview(p)],
          tags: [team.toLowerCase(), brand.toLowerCase(), comp.toLowerCase(), String(year), 'national'],
          isBestseller: p.bool(0.2),
          isNew: year >= 2024 && p.bool(0.5),
          isLimitedEdition: p.bool(0.12),
          isFeatured: p.bool(0.15),
        });
      });
    });
  });

  return list;
}

// ─── Exported data ────────────────────────────────────────────────────────────

export const jerseys: Jersey[] = generateJerseys();

export function getJerseyById(id: string): Jersey | undefined {
  return jerseys.find(j => j.id === id);
}

export interface SearchOptions {
  search?: string;
  category?: string;   // 'All' | 'Clubs' | 'National Teams' | specific comp
  season?: string;
  brand?: string;
  league?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sortBy?: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'popular' | 'rating';
  isBestseller?: boolean;
  isNew?: boolean;
  isLimitedEdition?: boolean;
  isFeatured?: boolean;
  club?: string;
  nationalTeam?: string;
  competition?: string;
}

export function searchJerseys(opts: SearchOptions = {}): Jersey[] {
  let result = jerseys;

  // Text search
  if (opts.search) {
    const q = opts.search.toLowerCase().trim();
    const tokens = q.split(/\s+/);
    result = result.filter(j => {
      const haystack = [
        j.name, j.club || '', j.nationalTeam || '', j.season, j.player || '',
        j.brand, j.league || '', j.competition || '', j.type,
        String(j.year), j.description,
        ...j.tags,
      ].join(' ').toLowerCase();
      return tokens.every(tok => haystack.includes(tok));
    });
  }

  // Category
  if (opts.category && opts.category !== 'All') {
    const cat = opts.category;
    if (cat === 'Clubs') {
      result = result.filter(j => j.category === 'club');
    } else if (cat === 'National Teams') {
      result = result.filter(j => j.category === 'national');
    } else {
      result = result.filter(j => j.competition === cat || j.category === cat.toLowerCase());
    }
  }

  // Club
  if (opts.club) result = result.filter(j => j.club === opts.club);

  // National team
  if (opts.nationalTeam) result = result.filter(j => j.nationalTeam === opts.nationalTeam);

  // Competition
  if (opts.competition) result = result.filter(j => j.competition === opts.competition);

  // Season
  if (opts.season) {
    const s = opts.season.toLowerCase();
    result = result.filter(j => j.season.toLowerCase().includes(s) || String(j.year).includes(s));
  }

  // Brand
  if (opts.brand) result = result.filter(j => j.brand.toLowerCase() === opts.brand!.toLowerCase());

  // League
  if (opts.league) result = result.filter(j => j.league?.toLowerCase() === opts.league!.toLowerCase());

  // Type
  if (opts.type && opts.type !== 'all') result = result.filter(j => j.type === opts.type);

  // Price
  if (opts.minPrice !== undefined) result = result.filter(j => j.price >= opts.minPrice!);
  if (opts.maxPrice !== undefined) result = result.filter(j => j.price <= opts.maxPrice!);

  // Stock
  if (opts.inStockOnly) {
    result = result.filter(j => Object.values(j.sizes).some(s => s !== 'out_of_stock'));
  }

  // Flags
  if (opts.isBestseller) result = result.filter(j => j.isBestseller);
  if (opts.isNew) result = result.filter(j => j.isNew);
  if (opts.isLimitedEdition) result = result.filter(j => j.isLimitedEdition);
  if (opts.isFeatured) result = result.filter(j => j.isFeatured);

  // Sort
  switch (opts.sortBy) {
    case 'newest':     result = [...result].sort((a, b) => b.year - a.year); break;
    case 'oldest':     result = [...result].sort((a, b) => a.year - b.year); break;
    case 'price_asc':  result = [...result].sort((a, b) => a.price - b.price); break;
    case 'price_desc': result = [...result].sort((a, b) => b.price - a.price); break;
    case 'popular':    result = [...result].sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0)); break;
    case 'rating':     result = [...result].sort((a, b) => b.rating - a.rating); break;
    default:           result = [...result].sort((a, b) => b.year - a.year);
  }

  return result;
}

export function getRelatedJerseys(jersey: Jersey, limit = 8): Jersey[] {
  const key = jersey.club || jersey.nationalTeam;
  return jerseys
    .filter(j => j.id !== jersey.id && (j.club === key || j.nationalTeam === key))
    .slice(0, limit);
}

export function getSimilarJerseys(jersey: Jersey, limit = 8): Jersey[] {
  return jerseys
    .filter(j => j.id !== jersey.id && j.year === jersey.year && j.category === jersey.category)
    .slice(0, limit);
}

export function getRecentlyViewed(ids: string[]): Jersey[] {
  return ids.map(id => jerseys.find(j => j.id === id)).filter(Boolean) as Jersey[];
}

export const ALL_BRANDS = [...new Set(jerseys.map(j => j.brand))].sort();
export const ALL_LEAGUES = [...new Set(jerseys.map(j => j.league).filter(Boolean))].sort() as string[];
export const ALL_CLUBS = [...new Set(jerseys.map(j => j.club).filter(Boolean))].sort() as string[];
export const ALL_COMPETITIONS = [...new Set(jerseys.map(j => j.competition).filter(Boolean))].sort() as string[];
export const ALL_NATIONAL_TEAMS = [...new Set(jerseys.map(j => j.nationalTeam).filter(Boolean))].sort() as string[];
