import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearch, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Search as SearchIcon, SlidersHorizontal, X, ChevronDown, Filter } from 'lucide-react';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';
import { cn } from '@/lib/utils';
import { searchJerseys, ALL_BRANDS, ALL_LEAGUES, ALL_CLUBS, ALL_COMPETITIONS, type SearchOptions } from '@/data/jerseys';
import { ProductCard } from '@/components/ui/product-card';

const PAGE_SIZE = 24;
const SORTS = [
  { value: 'newest', en: 'Newest', ar: 'الأحدث' },
  { value: 'oldest', en: 'Oldest', ar: 'الأقدم' },
  { value: 'price_asc', en: 'Price ↑', ar: 'السعر ↑' },
  { value: 'price_desc', en: 'Price ↓', ar: 'السعر ↓' },
  { value: 'popular', en: 'Popular', ar: 'الأشهر' },
  { value: 'rating', en: 'Top Rated', ar: 'الأعلى تقييماً' },
] as const;
type SortKey = typeof SORTS[number]['value'];

const CATEGORIES = ['All', 'Clubs', 'National Teams', 'World Cup', 'Euro', 'Copa América', 'AFCON', 'Asian Cup', 'Champions League', 'Europa League'];
const TYPES = ['all', 'home', 'away', 'third', 'goalkeeper', 'special'];

export function Search() {
  const rawSearch = useSearch();
  const [, navigate] = useLocation();
  const { lang, fmt, isRTL } = useAppContext();

  const params = new URLSearchParams(rawSearch);

  const [query, setQuery] = useState(params.get('q') || '');
  const [category, setCategory] = useState(params.get('cat') || 'All');
  const [brand, setBrand] = useState(params.get('brand') || '');
  const [league, setLeague] = useState(params.get('league') || '');
  const [type, setType] = useState(params.get('type') || 'all');
  const [minPrice, setMinPrice] = useState(params.get('min') ? Number(params.get('min')) : 0);
  const [maxPrice, setMaxPrice] = useState(params.get('max') ? Number(params.get('max')) : 20000);
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [isNew, setIsNew] = useState(params.get('new') === 'true');
  const [isLimited, setIsLimited] = useState(params.get('limited') === 'true');
  const [page, setPage] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filtered = useMemo(() => {
    const opts: SearchOptions = { sortBy };
    if (query.trim()) opts.search = query.trim();
    if (category !== 'All') {
      if (category === 'Clubs') opts.category = 'Clubs';
      else if (category === 'National Teams') opts.category = 'National Teams';
      else opts.competition = category;
    }
    if (brand) opts.brand = brand;
    if (league) opts.league = league;
    if (type !== 'all') opts.type = type;
    if (minPrice > 0) opts.minPrice = minPrice;
    if (maxPrice < 20000) opts.maxPrice = maxPrice;
    if (inStockOnly) opts.inStockOnly = true;
    if (isNew) opts.isNew = true;
    if (isLimited) opts.isLimitedEdition = true;
    return searchJerseys(opts);
  }, [query, category, brand, league, type, minPrice, maxPrice, inStockOnly, isNew, isLimited, sortBy]);

  const displayed = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = displayed.length < filtered.length;

  const clearFilters = useCallback(() => {
    setQuery(''); setCategory('All'); setBrand(''); setLeague(''); setType('all');
    setMinPrice(0); setMaxPrice(20000); setInStockOnly(false); setIsNew(false); setIsLimited(false);
    setSortBy('newest'); setPage(1);
  }, []);

  const activeFilterCount = [
    query, brand, league,
    category !== 'All', type !== 'all',
    minPrice > 0, maxPrice < 20000,
    inStockOnly, isNew, isLimited,
  ].filter(Boolean).length;

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">{t[lang].filter_by}</h3>
        <div className="space-y-1">
          {CATEGORIES.map(cat => (
            <button key={cat}
              onClick={() => { setCategory(cat); setPage(1); }}
              className={cn('w-full text-start px-3 py-2 rounded-lg text-sm font-semibold transition-colors',
                category === cat ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}>
              {cat === 'All' ? (isRTL ? 'الكل' : 'All') : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">{t[lang].brand}</h3>
        <div className="space-y-1.5">
          {['', ...ALL_BRANDS].map(b => (
            <label key={b} className="flex items-center gap-2.5 cursor-pointer group">
              <input type="radio" checked={brand === b} onChange={() => { setBrand(b); setPage(1); }}
                className="accent-primary w-3.5 h-3.5" />
              <span className={cn('text-sm', brand === b ? 'font-bold text-foreground' : 'text-muted-foreground group-hover:text-foreground')}>
                {b || (isRTL ? 'الكل' : 'All Brands')}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Type */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">{isRTL ? 'النوع' : 'Type'}</h3>
        <div className="flex flex-wrap gap-1.5">
          {TYPES.map(tp => (
            <button key={tp}
              onClick={() => { setType(tp); setPage(1); }}
              className={cn('px-3 py-1.5 rounded-full text-xs font-bold border capitalize transition-colors',
                type === tp ? 'bg-primary/15 text-primary border-primary/40' : 'border-border text-muted-foreground hover:text-foreground'
              )}>
              {tp === 'all' ? (isRTL ? 'الكل' : 'All') : tp}
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">{t[lang].price}</h3>
        <div className="flex gap-2">
          <input type="number" placeholder="0" value={minPrice || ''}
            onChange={e => { setMinPrice(Number(e.target.value) || 0); setPage(1); }}
            className="input-base text-sm py-2 flex-1 min-w-0" />
          <span className="self-center text-muted-foreground text-sm">—</span>
          <input type="number" placeholder="20000" value={maxPrice < 20000 ? maxPrice : ''}
            onChange={e => { setMaxPrice(Number(e.target.value) || 20000); setPage(1); }}
            className="input-base text-sm py-2 flex-1 min-w-0" />
        </div>
        <p className="text-xs text-muted-foreground mt-1">{isRTL ? 'بالدينار الجزائري' : 'In DZD'}</p>
      </div>

      {/* Flags */}
      <div className="space-y-2">
        {[
          { label: isRTL ? 'متوفر فقط' : 'In Stock Only', val: inStockOnly, set: setInStockOnly },
          { label: isRTL ? 'وصل حديثاً' : 'New Arrivals', val: isNew, set: setIsNew },
          { label: isRTL ? 'إصدار محدود' : 'Limited Edition', val: isLimited, set: setIsLimited },
        ].map(({ label, val, set }) => (
          <label key={label} className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={val} onChange={e => { set(e.target.checked); setPage(1); }}
              className="accent-primary w-4 h-4 rounded" />
            <span className="text-sm text-muted-foreground">{label}</span>
          </label>
        ))}
      </div>

      {activeFilterCount > 0 && (
        <button onClick={clearFilters}
          className="w-full py-2.5 text-sm font-bold border border-destructive/40 text-destructive rounded-xl hover:bg-destructive/10 transition-colors">
          {t[lang].clear} ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="page-top min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-black">{t[lang].search}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filtered.length.toLocaleString()} {t[lang].kits_found}
          </p>
        </div>

        {/* Search bar */}
        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <SearchIcon className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); setPage(1); }}
              placeholder={isRTL ? 'ابحث عن قميص، نادٍ، لاعب...' : 'Search jersey, club, player…'}
              className="input-base ps-9 pe-4 py-3"
            />
            {query && (
              <button onClick={() => setQuery('')}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="relative">
            <select value={sortBy} onChange={e => setSortBy(e.target.value as SortKey)}
              className="input-base ps-3 pe-8 py-3 appearance-none cursor-pointer">
              {SORTS.map(s => (
                <option key={s.value} value={s.value}>{lang === 'ar' ? s.ar : s.en}</option>
              ))}
            </select>
            <ChevronDown className="absolute end-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          </div>
          <button onClick={() => setSidebarOpen(v => !v)}
            className={cn('lg:hidden p-3 rounded-xl border transition-colors relative',
              sidebarOpen ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'
            )}>
            <SlidersHorizontal className="w-4.5 h-4.5" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -end-1 w-4 h-4 bg-primary text-primary-foreground text-[9px] font-black rounded-full flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Active filter chips */}
        {activeFilterCount > 0 && (
          <div className="flex gap-2 mb-4 flex-wrap">
            {query && <FilterChip label={`"${query}"`} onRemove={() => setQuery('')} />}
            {category !== 'All' && <FilterChip label={category} onRemove={() => setCategory('All')} />}
            {brand && <FilterChip label={brand} onRemove={() => setBrand('')} />}
            {league && <FilterChip label={league} onRemove={() => setLeague('')} />}
            {type !== 'all' && <FilterChip label={type} onRemove={() => setType('all')} />}
            {isNew && <FilterChip label={isRTL ? 'وصل حديثاً' : 'New'} onRemove={() => setIsNew(false)} />}
            {isLimited && <FilterChip label={isRTL ? 'محدود' : 'Limited'} onRemove={() => setIsLimited(false)} />}
            <button onClick={clearFilters} className="text-xs text-muted-foreground hover:text-destructive px-2">
              {t[lang].clear}
            </button>
          </div>
        )}

        <div className="flex gap-6">
          {/* Sidebar — desktop */}
          <aside className="hidden lg:block w-60 shrink-0">
            <div className="sticky top-24 card-base p-5">
              <FilterPanel />
            </div>
          </aside>

          {/* Mobile sidebar overlay */}
          {sidebarOpen && (
            <div className="lg:hidden fixed inset-0 z-50 flex">
              <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
              <div className={cn('relative bg-card border-border w-72 overflow-y-auto p-5', isRTL ? 'me-auto border-e' : 'ms-auto border-s')}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-black">{t[lang].filter_by}</h3>
                  <button onClick={() => setSidebarOpen(false)}><X className="w-5 h-5" /></button>
                </div>
                <FilterPanel />
              </div>
            </div>
          )}

          {/* Results */}
          <div className="flex-1 min-w-0">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
                <SearchIcon className="w-16 h-16 text-muted-foreground/20" />
                <p className="text-xl font-black text-muted-foreground">{t[lang].no_results}</p>
                <button onClick={clearFilters} className="btn-outline">{t[lang].clear}</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                  {displayed.map((j, i) => (
                    <motion.div key={j.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min((i % PAGE_SIZE) * 0.02, 0.4) }}>
                      <ProductCard jersey={j} />
                    </motion.div>
                  ))}
                </div>
                {hasMore && (
                  <div className="flex justify-center mt-8">
                    <button onClick={() => setPage(p => p + 1)} className="btn-outline px-10">
                      {t[lang].load_more} ({filtered.length - displayed.length})
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/15 text-primary text-xs font-bold rounded-full border border-primary/30">
      {label}
      <button onClick={onRemove}><X className="w-3 h-3" /></button>
    </span>
  );
}
