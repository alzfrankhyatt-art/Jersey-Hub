import { useState, useMemo, useCallback, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, ChevronDown, Star, Shield, Truck, RotateCcw, Award, X } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';
import { cn } from '@/lib/utils';
import { searchJerseys, jerseys, type SearchOptions } from '@/data/jerseys';
import { ProductCard } from '@/components/ui/product-card';

const PAGE_SIZE = 48;

const CATEGORIES = [
  'All', 'Clubs', 'National Teams',
  'World Cup', 'Euro', 'Copa América', 'AFCON', 'Asian Cup',
  'Champions League', 'Europa League',
];

const SEASONS = ['All', ...Array.from({ length: 27 }, (_, i) => String(2026 - i))];
const SORTS = [
  { value: 'newest', labelEn: 'Newest', labelAr: 'الأحدث' },
  { value: 'oldest', labelEn: 'Oldest', labelAr: 'الأقدم' },
  { value: 'price_asc', labelEn: 'Price ↑', labelAr: 'السعر تصاعدي' },
  { value: 'price_desc', labelEn: 'Price ↓', labelAr: 'السعر تنازلي' },
  { value: 'popular', labelEn: 'Popular', labelAr: 'الأكثر شعبية' },
  { value: 'rating', labelEn: 'Top Rated', labelAr: 'الأعلى تقييماً' },
] as const;

type SortKey = typeof SORTS[number]['value'];

// Pick featured sections from static data
const featuredJerseys = jerseys.filter(j => j.isFeatured).slice(0, 12);
const bestSellers = jerseys.filter(j => j.isBestseller).slice(0, 8);
const newArrivals = jerseys.filter(j => j.isNew).slice(0, 8);
const limitedEdition = jerseys.filter(j => j.isLimitedEdition).slice(0, 8);

const POPULAR_CLUBS = [
  'Real Madrid', 'FC Barcelona', 'Manchester United', 'Liverpool FC',
  'Bayern Munich', 'PSG', 'Juventus', 'Manchester City',
];

const NATIONAL_TEAMS = [
  'Brazil', 'Argentina', 'France', 'Germany',
  'Portugal', 'Spain', 'Algeria', 'Morocco',
];

const SAMPLE_REVIEWS = jerseys
  .flatMap(j => j.reviews.slice(0, 1))
  .slice(0, 3);

const WHY_US_FEATURES = [
  {
    icon: Shield,
    en: { title: 'Authentic Archive', sub: '26 seasons of verified original kits.' },
    ar: { title: 'أرشيف أصيل', sub: '26 موسم من القمصان الأصلية الموثقة.' },
  },
  {
    icon: Truck,
    en: { title: 'Nationwide Delivery', sub: 'Shipping to all 58 Algerian wilayas.' },
    ar: { title: 'توصيل وطني', sub: 'شحن لجميع ولايات الجزائر الـ 58.' },
  },
  {
    icon: RotateCcw,
    en: { title: 'Easy Returns', sub: '7-day hassle-free return policy.' },
    ar: { title: 'إرجاع سهل', sub: 'سياسة استرجاع 7 أيام بدون تعقيدات.' },
  },
  {
    icon: Award,
    en: { title: 'Premium Quality', sub: 'Top-tier fabric and stitching.' },
    ar: { title: 'جودة عالية', sub: 'أقمشة وخياطة على أعلى مستوى.' },
  },
];

function HorizontalRow({ jerseys: items, title }: { jerseys: typeof jerseys; title: string }) {
  return (
    <section className="section-padding">
      <div className="container-max">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">{title}</h2>
        </div>
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1">
          {items.map((j, i) => (
            <div key={j.id} className="w-[220px] shrink-0">
              <ProductCard jersey={j} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Home() {
  const { lang, fmt, isRTL } = useAppContext();
  const [, navigate] = useLocation();

  // Search/filter state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [season, setSeason] = useState('All');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const opts: SearchOptions = { sortBy };
    if (search.trim()) opts.search = search.trim();
    if (category !== 'All') {
      if (category === 'Clubs') opts.category = 'Clubs';
      else if (category === 'National Teams') opts.category = 'National Teams';
      else opts.competition = category;
    }
    if (season !== 'All') opts.season = season;
    return searchJerseys(opts);
  }, [search, category, season, sortBy]);

  const displayed = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = displayed.length < filtered.length;

  const clearFilters = useCallback(() => {
    setSearch(''); setCategory('All'); setSeason('All'); setSortBy('newest'); setPage(1);
  }, []);

  const hasActiveFilters = search || category !== 'All' || season !== 'All' || sortBy !== 'newest';

  return (
    <div className="page-top">
      {/* ── HERO ── */}
      <section className="relative flex items-center justify-center overflow-hidden"
        style={{ minHeight: 'calc(100vh - 72px)' }}>
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1600)',
            opacity: 0.18,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background" />

        <div className="relative text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="badge-new text-xs mb-4 inline-block">
              {isRTL ? '2000 – 2026 · 26 موسم' : '2000 – 2026 · 26 Seasons'}
            </span>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none mb-6">
              <span className="gold-gradient">{t[lang].hero_title.split('.')[0]}.</span>
              <br />
              <span className="text-foreground">{t[lang].hero_title.split('.').slice(1).join('.').trim()}</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              {t[lang].hero_sub}
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button
                onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="btn-primary text-base px-8 py-4"
              >
                {t[lang].hero_cta}
              </button>
              <a href="https://wa.me/213791933242" target="_blank" rel="noopener noreferrer"
                className="btn-whatsapp flex items-center gap-2 text-base px-8 py-4">
                <FaWhatsapp className="w-5 h-5" />
                WhatsApp
              </a>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="w-6 h-6 text-muted-foreground" />
        </motion.div>
      </section>

      {/* ── FEATURED ── */}
      {featuredJerseys.length > 0 && (
        <HorizontalRow jerseys={featuredJerseys} title={t[lang].featured} />
      )}

      {/* ── SEARCH & FILTER BAR ── */}
      <div ref={gridRef} className="sticky top-[72px] z-30 bg-background/90 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-3">
          {/* Search row */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder={isRTL ? 'ابحث عن نادٍ، لاعب، موسم...' : 'Search club, player, season…'}
                className="input-base ps-9 py-2.5"
              />
              {search && (
                <button onClick={() => { setSearch(''); setPage(1); }}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={e => { setSortBy(e.target.value as SortKey); setPage(1); }}
                className="input-base ps-3 pe-8 py-2.5 appearance-none cursor-pointer min-w-[120px]"
              >
                {SORTS.map(s => (
                  <option key={s.value} value={s.value}>
                    {lang === 'ar' ? s.labelAr : s.labelEn}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute end-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            </div>

            {/* Season filter */}
            <div className="relative hidden md:block">
              <select
                value={season}
                onChange={e => { setSeason(e.target.value); setPage(1); }}
                className="input-base ps-3 pe-8 py-2.5 appearance-none cursor-pointer min-w-[100px]"
              >
                {SEASONS.map(s => (
                  <option key={s} value={s}>{s === 'All' ? (isRTL ? 'كل المواسم' : 'All Years') : s}</option>
                ))}
              </select>
              <ChevronDown className="absolute end-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            </div>

            <button onClick={() => setFiltersOpen(v => !v)}
              className={cn('p-2.5 rounded-xl border transition-colors',
                filtersOpen ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground hover:text-foreground'
              )}>
              <SlidersHorizontal className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide mt-2 pb-0.5">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => { setCategory(cat); setPage(1); }}
                className={cn(
                  'shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-200',
                  category === cat
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground'
                )}
              >
                {cat === 'All' ? (isRTL ? 'الكل' : 'All') : cat}
              </button>
            ))}
          </div>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {search && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/15 text-primary text-xs font-bold rounded-full border border-primary/30">
                  "{search}"
                  <button onClick={() => setSearch('')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {category !== 'All' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-secondary text-foreground text-xs font-bold rounded-full border border-border">
                  {category}
                  <button onClick={() => setCategory('All')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {season !== 'All' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-secondary text-foreground text-xs font-bold rounded-full border border-border">
                  {season}
                  <button onClick={() => setSeason('All')}><X className="w-3 h-3" /></button>
                </span>
              )}
              <button onClick={clearFilters}
                className="px-3 py-1 text-xs font-bold text-muted-foreground hover:text-destructive transition-colors">
                {t[lang].clear}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── MAIN GRID ── */}
      <section className="section-padding py-8">
        <div className="container-max">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              {isRTL
                ? `${filtered.length.toLocaleString()} ${t[lang].kits_found}`
                : `${filtered.length.toLocaleString()} ${t[lang].kits_found}`}
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
              <Search className="w-16 h-16 text-muted-foreground/20" />
              <p className="text-xl font-black text-muted-foreground">{t[lang].no_results}</p>
              <button onClick={clearFilters} className="btn-outline text-sm">{t[lang].clear}</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                {displayed.map(j => (
                  <ProductCard key={j.id} jersey={j} />
                ))}
              </div>

              {hasMore && (
                <div className="flex justify-center mt-10">
                  <button onClick={() => setPage(p => p + 1)} className="btn-outline px-10">
                    {t[lang].load_more} ({filtered.length - displayed.length} {isRTL ? 'متبقية' : 'remaining'})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ── BEST SELLERS ── */}
      {bestSellers.length > 0 && (
        <section className="section-padding py-10 bg-card/50 border-y border-border">
          <div className="container-max">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="section-title">{t[lang].bestsellers}</h2>
                <p className="section-subtitle">{isRTL ? 'الأكثر طلباً من المشجعين' : 'Most requested by fans'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {bestSellers.map(j => <ProductCard key={j.id} jersey={j} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── NEW ARRIVALS ── */}
      {newArrivals.length > 0 && (
        <section className="section-padding py-10">
          <div className="container-max">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="section-title">{t[lang].new_arrivals}</h2>
                <p className="section-subtitle">{isRTL ? 'أحدث الإضافات للأرشيف' : 'Latest additions to the archive'}</p>
              </div>
              <Link href="/search?new=true" className="text-sm text-primary font-bold hover:underline">
                {t[lang].view_all}
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {newArrivals.map(j => <ProductCard key={j.id} jersey={j} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── LIMITED EDITION ── */}
      {limitedEdition.length > 0 && (
        <section className="section-padding py-12 bg-gradient-to-br from-purple-900/20 to-background border-y border-purple-500/20">
          <div className="container-max">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="badge-limited mb-2 inline-block">{isRTL ? 'حصري' : 'Exclusive'}</span>
                <h2 className="section-title">{t[lang].limited}</h2>
                <p className="section-subtitle">{isRTL ? 'كميات محدودة — لا تفوّت الفرصة' : 'Limited quantities — don\'t miss out'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {limitedEdition.map(j => <ProductCard key={j.id} jersey={j} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── POPULAR CLUBS ── */}
      <section className="section-padding py-10">
        <div className="container-max">
          <h2 className="section-title mb-2">{t[lang].popular_clubs}</h2>
          <p className="section-subtitle mb-6">{isRTL ? 'استعرض حسب النادي' : 'Browse by club'}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {POPULAR_CLUBS.map(club => {
              const count = jerseys.filter(j => j.club === club).length;
              return (
                <button key={club}
                  onClick={() => { setCategory('Clubs'); setSearch(club); setPage(1); gridRef.current?.scrollIntoView({ behavior: 'smooth' }); }}
                  className="group card-base p-5 text-center hover:border-primary/50 transition-all hover:-translate-y-1 cursor-pointer">
                  <div className="w-14 h-14 rounded-full bg-muted mx-auto mb-3 flex items-center justify-center text-2xl font-black text-muted-foreground group-hover:text-primary transition-colors">
                    {club[0]}
                  </div>
                  <p className="font-bold text-sm">{club}</p>
                  <p className="text-xs text-muted-foreground mt-1">{count} {isRTL ? 'قميص' : 'kits'}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── NATIONAL TEAMS ── */}
      <section className="section-padding py-10 bg-card/50 border-y border-border">
        <div className="container-max">
          <h2 className="section-title mb-2">{t[lang].national_teams}</h2>
          <p className="section-subtitle mb-6">{isRTL ? 'قمصان المنتخبات الوطنية' : 'National team shirts'}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {NATIONAL_TEAMS.map(team => {
              const count = jerseys.filter(j => j.nationalTeam === team).length;
              return (
                <button key={team}
                  onClick={() => { setCategory('National Teams'); setSearch(team); setPage(1); gridRef.current?.scrollIntoView({ behavior: 'smooth' }); }}
                  className="group card-base p-5 text-center hover:border-primary/50 transition-all hover:-translate-y-1 cursor-pointer">
                  <div className="w-14 h-14 rounded-full bg-muted mx-auto mb-3 flex items-center justify-center text-2xl font-black text-muted-foreground group-hover:text-primary transition-colors">
                    {team[0]}
                  </div>
                  <p className="font-bold text-sm">{team}</p>
                  <p className="text-xs text-muted-foreground mt-1">{count} {isRTL ? 'قميص' : 'kits'}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SEASON COLLECTIONS ── */}
      <section className="section-padding py-10">
        <div className="container-max">
          <h2 className="section-title mb-2">{t[lang].season_collections}</h2>
          <p className="section-subtitle mb-6">{isRTL ? 'تصفح حسب الموسم' : 'Browse by season'}</p>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
            {Array.from({ length: 27 }, (_, i) => 2026 - i).map(year => {
              const count = jerseys.filter(j => j.year === year).length;
              return (
                <button key={year}
                  onClick={() => { setSeason(String(year)); setPage(1); gridRef.current?.scrollIntoView({ behavior: 'smooth' }); }}
                  className={cn(
                    'shrink-0 flex flex-col items-center gap-1 px-4 py-3 rounded-xl border transition-all',
                    season === String(year) ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:border-primary/40 text-foreground'
                  )}>
                  <span className="font-black text-base">{year}</span>
                  <span className="text-[10px] text-muted-foreground">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE US ── */}
      <section className="section-padding py-14 bg-card/50 border-y border-border">
        <div className="container-max">
          <div className="text-center mb-10">
            <h2 className="section-title">{t[lang].why_us}</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {WHY_US_FEATURES.map(({ icon: Icon, en, ar }) => {
              const info = lang === 'ar' ? ar : en;
              return (
                <div key={info.title} className="card-base p-6 text-center hover:border-primary/40 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-black text-sm mb-1.5">{info.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{info.sub}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CUSTOMER REVIEWS ── */}
      <section className="section-padding py-12">
        <div className="container-max">
          <div className="text-center mb-8">
            <h2 className="section-title">{t[lang].customer_reviews}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {SAMPLE_REVIEWS.map((review, i) => (
              <div key={i} className="card-base p-6">
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, si) => (
                    <Star key={si} className={cn('w-4 h-4', si < review.rating ? 'fill-primary text-primary' : 'text-muted-foreground/30')} />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{review.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-black text-primary">
                    {review.name[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold">{review.name}</p>
                    <p className="text-[10px] text-muted-foreground">{review.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
