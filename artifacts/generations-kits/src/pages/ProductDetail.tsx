import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, ShoppingBag, Share2, ChevronLeft, ChevronRight, X, ZoomIn,
  Star, Shield, Truck, RotateCcw, Copy, Check, GitCompare, Minus, Plus,
  ChevronDown,
} from 'lucide-react';
import { FaWhatsapp, FaFacebook } from 'react-icons/fa';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';
import { cn } from '@/lib/utils';
import { getJerseyById, getRelatedJerseys, getSimilarJerseys, getRecentlyViewed } from '@/data/jerseys';
import { ProductCard } from '@/components/ui/product-card';

type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const {
    addToCart, lang, fmt, isRTL,
    toggleWishlist, isInWishlist,
    toggleCompare, isInCompare,
    addToRecentlyViewed, recentlyViewed,
  } = useAppContext();

  const jersey = getJerseyById(id ?? '');

  const [imgIndex, setImgIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'desc' | 'details' | 'reviews'>('desc');

  useEffect(() => {
    if (id) { addToRecentlyViewed(id); window.scrollTo(0, 0); }
    setImgIndex(0); setSelectedSize(null); setQty(1); setAdded(false);
  }, [id, addToRecentlyViewed]);

  const inWish = isInWishlist(id ?? '');
  const inComp = isInCompare(id ?? '');

  const handleAddToCart = useCallback(() => {
    if (!jersey || !selectedSize) return;
    addToCart(jersey.id, selectedSize, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }, [jersey, selectedSize, qty, addToCart]);

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  if (!jersey) {
    return (
      <div className="page-top flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-2xl font-black text-muted-foreground">{isRTL ? 'القميص غير موجود' : 'Jersey not found'}</p>
        <Link href="/" className="btn-primary">{t[lang].back}</Link>
      </div>
    );
  }

  const hasDiscount = !!jersey.originalPrice;
  const discountPct = hasDiscount ? Math.round((1 - jersey.price / jersey.originalPrice!) * 100) : 0;
  const related = getRelatedJerseys(jersey, 8);
  const similar = getSimilarJerseys(jersey, 8);
  const recentItems = getRecentlyViewed(recentlyViewed.filter(i => i !== jersey.id).slice(0, 8));

  const stockStatus = selectedSize ? jersey.sizes[selectedSize as keyof typeof jersey.sizes] as StockStatus : null;
  const hasAnyStock = SIZES.some(s => jersey.sizes[s] !== 'out_of_stock');

  const waText = encodeURIComponent(
    `مرحباً، أريد الطلب:\n${jersey.name} | ${selectedSize || '?'} | ${fmt(jersey.price)}\n${window.location.href}`
  );

  const avgRating = jersey.reviews.length > 0
    ? jersey.reviews.reduce((s, r) => s + r.rating, 0) / jersey.reviews.length
    : jersey.rating;

  return (
    <div className="page-top">
      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightbox(false)}
          >
            <button className="absolute top-4 end-4 p-2 text-white" onClick={() => setLightbox(false)}>
              <X className="w-7 h-7" />
            </button>
            <button className="absolute start-4 top-1/2 -translate-y-1/2 p-2 text-white"
              onClick={e => { e.stopPropagation(); setImgIndex(i => (i - 1 + jersey.images.length) % jersey.images.length); }}>
              <ChevronLeft className="w-8 h-8" />
            </button>
            <img src={jersey.images[imgIndex]} alt={jersey.name}
              className="max-h-[90vh] max-w-full object-contain rounded-xl"
              onClick={e => e.stopPropagation()} />
            <button className="absolute end-4 top-1/2 -translate-y-1/2 p-2 text-white"
              onClick={e => { e.stopPropagation(); setImgIndex(i => (i + 1) % jersey.images.length); }}>
              <ChevronRight className="w-8 h-8" />
            </button>
            <div className="absolute bottom-4 flex gap-2">
              {jersey.images.map((_, i) => (
                <button key={i} onClick={e => { e.stopPropagation(); setImgIndex(i); }}
                  className={cn('w-2 h-2 rounded-full transition-colors', i === imgIndex ? 'bg-primary' : 'bg-white/30')} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-6 flex-wrap">
          <Link href="/" className="hover:text-foreground">{t[lang].home}</Link>
          <span>/</span>
          <Link href="/search" className="hover:text-foreground">{isRTL ? 'الأرشيف' : 'Archive'}</Link>
          <span>/</span>
          <span className="text-foreground font-semibold line-clamp-1">{jersey.name}</span>
        </nav>

        {/* Main grid */}
        <div className="grid lg:grid-cols-2 gap-8 xl:gap-12">
          {/* ── IMAGES ── */}
          <div className="space-y-3">
            {/* Main image */}
            <div className="relative aspect-square md:aspect-[4/5] rounded-2xl overflow-hidden bg-muted group">
              <img src={jersey.images[imgIndex]} alt={jersey.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Zoom btn */}
              <button onClick={() => setLightbox(true)}
                className="absolute bottom-3 end-3 w-9 h-9 rounded-xl bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors">
                <ZoomIn className="w-4 h-4" />
              </button>
              {/* Nav arrows */}
              {jersey.images.length > 1 && (
                <>
                  <button onClick={() => setImgIndex(i => (i - 1 + jersey.images.length) % jersey.images.length)}
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors opacity-0 group-hover:opacity-100">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button onClick={() => setImgIndex(i => (i + 1) % jersey.images.length)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors opacity-0 group-hover:opacity-100 me-10">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            {/* Thumbnails */}
            {jersey.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {jersey.images.map((img, i) => (
                  <button key={i} onClick={() => setImgIndex(i)}
                    className={cn('w-16 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all',
                      i === imgIndex ? 'border-primary' : 'border-transparent hover:border-border'
                    )}>
                    <img src={img} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── INFO ── */}
          <div className="space-y-5">
            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              {jersey.isNew && <span className="badge-new">New</span>}
              {hasDiscount && <span className="badge-sale">-{discountPct}%</span>}
              {jersey.isLimitedEdition && <span className="badge-limited">{t[lang].limited}</span>}
              {jersey.isBestseller && <span className="badge-bestseller">★ {t[lang].bestsellers}</span>}
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-border text-muted-foreground capitalize">
                {jersey.type}
              </span>
              {jersey.competition && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-500/30 text-blue-400 bg-blue-500/10">
                  {jersey.competition}
                </span>
              )}
            </div>

            {/* Title */}
            <div>
              <h1 className="text-2xl md:text-3xl font-black leading-tight">{jersey.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">{jersey.brand} · {jersey.season}</p>
              {jersey.league && <p className="text-xs text-muted-foreground/70 mt-0.5">{jersey.league}</p>}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={cn('w-4 h-4',
                    i < Math.round(avgRating) ? 'fill-primary text-primary' : 'text-muted-foreground/30'
                  )} />
                ))}
              </div>
              <span className="text-sm font-bold">{avgRating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">({jersey.reviews.length} {isRTL ? 'تقييم' : 'reviews'})</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-primary">{fmt(jersey.price)}</span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-muted-foreground line-through">{fmt(jersey.originalPrice!)}</span>
                  <span className="badge-sale">{discountPct}% {t[lang].discount}</span>
                </>
              )}
            </div>

            {/* Stock indicator */}
            <div className="flex items-center gap-2">
              {hasAnyStock ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-sm text-green-400 font-semibold">{t[lang].in_stock}</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-red-400" />
                  <span className="text-sm text-red-400 font-semibold">{t[lang].out_of_stock}</span>
                </>
              )}
            </div>

            {/* Size selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-bold">{t[lang].size}</p>
                <button className="text-xs text-primary hover:underline">{t[lang].size_guide}</button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {SIZES.map(s => {
                  const status = jersey.sizes[s] as StockStatus;
                  const disabled = status === 'out_of_stock';
                  return (
                    <button
                      key={s}
                      disabled={disabled}
                      onClick={() => setSelectedSize(selectedSize === s ? null : s)}
                      className={cn(
                        'w-14 h-12 rounded-xl border font-bold text-sm transition-all',
                        disabled
                          ? 'border-border/40 text-muted-foreground/30 line-through cursor-not-allowed bg-muted/30'
                          : selectedSize === s
                          ? 'border-primary bg-primary/20 text-primary'
                          : status === 'low_stock'
                          ? 'border-yellow-500/60 text-yellow-400 hover:border-yellow-400'
                          : 'border-border hover:border-primary text-foreground'
                      )}
                    >
                      {s}
                      {status === 'low_stock' && !disabled && (
                        <span className="block text-[8px] font-black">LOW</span>
                      )}
                    </button>
                  );
                })}
              </div>
              {!selectedSize && hasAnyStock && (
                <p className="text-xs text-orange-400 mt-2">{t[lang].select_size}</p>
              )}
              {stockStatus === 'low_stock' && (
                <p className="text-xs text-yellow-400 mt-2">{isRTL ? '⚠️ كمية محدودة!' : '⚠️ Only a few left!'}</p>
              )}
            </div>

            {/* Quantity */}
            <div>
              <p className="text-sm font-bold mb-2">{t[lang].quantity}</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-secondary transition-colors">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-black text-lg">{qty}</span>
                <button onClick={() => setQty(q => q + 1)}
                  className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-secondary transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleAddToCart}
                disabled={!hasAnyStock || !selectedSize}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-black text-sm transition-all duration-200',
                  !hasAnyStock
                    ? 'bg-muted text-muted-foreground cursor-not-allowed'
                    : !selectedSize
                    ? 'bg-primary/30 text-primary cursor-pointer border border-primary/40 animate-pulse'
                    : added
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-primary text-primary-foreground hover:opacity-90'
                )}
              >
                <ShoppingBag className="w-4 h-4" />
                {added ? t[lang].added : !selectedSize ? t[lang].select_size : t[lang].add_to_cart}
              </button>
              <button
                onClick={() => toggleWishlist(jersey.id)}
                className={cn(
                  'w-12 h-[52px] rounded-xl border flex items-center justify-center transition-all duration-200',
                  inWish ? 'border-red-500/40 bg-red-500/10 text-red-500' : 'border-border hover:border-red-400 text-muted-foreground hover:text-red-400'
                )}
              >
                <Heart className={cn('w-5 h-5', inWish ? 'fill-current' : '')} />
              </button>
              <button
                onClick={() => toggleCompare(jersey.id)}
                className={cn(
                  'w-12 h-[52px] rounded-xl border flex items-center justify-center transition-all duration-200',
                  inComp ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary hover:text-primary'
                )}
              >
                <GitCompare className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* WhatsApp */}
            <a
              href={`https://wa.me/213791933242?text=${waText}`}
              target="_blank" rel="noopener noreferrer"
              className="btn-whatsapp w-full flex items-center justify-center gap-2"
            >
              <FaWhatsapp className="w-5 h-5" />
              {isRTL ? 'اطلب عبر واتساب' : 'Order via WhatsApp'}
            </a>

            {/* Share */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs text-muted-foreground">{t[lang].share}:</span>
              <a href={`https://wa.me/?text=${encodeURIComponent(jersey.name + ' - ' + window.location.href)}`}
                target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-[#25D366]/15 text-[#25D366] flex items-center justify-center hover:bg-[#25D366]/25 transition-colors">
                <FaWhatsapp className="w-3.5 h-3.5" />
              </a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center hover:bg-blue-500/25 transition-colors">
                <FaFacebook className="w-3.5 h-3.5" />
              </a>
              <button onClick={copyLink}
                className="w-8 h-8 rounded-lg bg-secondary text-muted-foreground flex items-center justify-center hover:text-foreground transition-colors">
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border">
              {[
                { icon: Shield, en: 'Authentic', ar: 'أصيل 100%' },
                { icon: Truck, en: 'All Wilayas', ar: 'كل الولايات' },
                { icon: RotateCcw, en: '7-Day Return', ar: 'إرجاع 7 أيام' },
              ].map(({ icon: Icon, en, ar }) => (
                <div key={en} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-secondary/50">
                  <Icon className="w-4 h-4 text-primary" />
                  <span className="text-[10px] font-bold text-center">{isRTL ? ar : en}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="mt-12">
          <div className="flex border-b border-border">
            {([
              { key: 'desc', en: 'Description', ar: 'الوصف' },
              { key: 'details', en: 'Details', ar: 'التفاصيل' },
              { key: 'reviews', en: `Reviews (${jersey.reviews.length})`, ar: `التقييمات (${jersey.reviews.length})` },
            ] as const).map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'px-5 py-3 text-sm font-bold border-b-2 transition-colors',
                  activeTab === tab.key
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}>
                {lang === 'ar' ? tab.ar : tab.en}
              </button>
            ))}
          </div>

          <div className="pt-6">
            {activeTab === 'desc' && (
              <p className="text-muted-foreground leading-relaxed max-w-2xl">{jersey.description}</p>
            )}

            {activeTab === 'details' && (
              <div className="grid sm:grid-cols-2 gap-3 max-w-lg">
                {[
                  { en: 'Season', ar: 'الموسم', val: jersey.season },
                  { en: 'Year', ar: 'السنة', val: jersey.year },
                  { en: 'Brand', ar: 'العلامة', val: jersey.brand },
                  { en: 'Type', ar: 'النوع', val: jersey.type },
                  { en: 'Category', ar: 'الفئة', val: jersey.category },
                  ...(jersey.competition ? [{ en: 'Competition', ar: 'البطولة', val: jersey.competition }] : []),
                  ...(jersey.league ? [{ en: 'League', ar: 'الدوري', val: jersey.league }] : []),
                  ...(jersey.player ? [{ en: 'Player', ar: 'اللاعب', val: jersey.player }] : []),
                ].map(row => (
                  <div key={row.en} className="flex justify-between items-center py-2.5 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">{isRTL ? row.ar : row.en}</span>
                    <span className="text-sm font-bold capitalize">{String(row.val)}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-4 max-w-2xl">
                {jersey.reviews.map(review => (
                  <div key={review.id} className="card-base p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-black text-primary">
                          {review.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{review.name}</p>
                          <p className="text-xs text-muted-foreground">{review.date}</p>
                        </div>
                      </div>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={cn('w-3.5 h-3.5',
                            i < review.rating ? 'fill-primary text-primary' : 'text-muted-foreground/30'
                          )} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── RELATED ── */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">{t[lang].related}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {related.map(j => <ProductCard key={j.id} jersey={j} />)}
            </div>
          </section>
        )}

        {/* ── SIMILAR ERA ── */}
        {similar.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">{t[lang].similar}</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {similar.map(j => (
                <div key={j.id} className="w-[220px] shrink-0">
                  <ProductCard jersey={j} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── RECENTLY VIEWED ── */}
        {recentItems.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">{t[lang].recently_viewed}</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {recentItems.map(j => (
                <div key={j.id} className="w-[220px] shrink-0">
                  <ProductCard jersey={j} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ── STICKY MOBILE BAR ── */}
      <div className="fixed bottom-0 inset-x-0 md:hidden bg-card/95 backdrop-blur-md border-t border-border p-3 z-30 flex gap-2">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground line-clamp-1">{jersey.name}</p>
          <p className="font-black text-primary">{fmt(jersey.price)}</p>
        </div>
        <button
          onClick={handleAddToCart}
          disabled={!hasAnyStock}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-sm transition-colors',
            hasAnyStock
              ? added ? 'bg-green-500/20 text-green-400' : 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground cursor-not-allowed'
          )}
        >
          <ShoppingBag className="w-4 h-4" />
          {added ? t[lang].added : t[lang].add_to_cart}
        </button>
      </div>
    </div>
  );
}
