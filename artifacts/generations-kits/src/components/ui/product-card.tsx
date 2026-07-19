import { useState } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, Eye, GitCompare, Star } from 'lucide-react';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';
import { cn } from '@/lib/utils';
import type { Jersey } from '@/data/jerseys';

interface ProductCardProps {
  jersey: Jersey;
  className?: string;
}

const SIZE_KEYS = ['S', 'M', 'L', 'XL', 'XXL'] as const;

export function ProductCard({ jersey, className }: ProductCardProps) {
  const {
    addToCart, lang, fmt,
    toggleWishlist, isInWishlist,
    toggleCompare, isInCompare,
  } = useAppContext();

  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const inWish = isInWishlist(jersey.id);
  const inComp = isInCompare(jersey.id);
  const hasDiscount = !!jersey.originalPrice;
  const discountPct = hasDiscount
    ? Math.round((1 - jersey.price / jersey.originalPrice!) * 100)
    : 0;

  const availableSizes = SIZE_KEYS.filter(s => jersey.sizes[s] !== 'out_of_stock');
  const hasStock = availableSizes.length > 0;

  function handleAddToCart(size?: string) {
    const sz = size || selectedSize || availableSizes[0];
    if (!sz) return;
    addToCart(jersey.id, sz, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <>
      <div
        className={cn('group bg-card border border-border rounded-2xl overflow-hidden flex flex-col card-hover cursor-default', className)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Image */}
        <div className="relative aspect-[4/5] overflow-hidden bg-muted/40">
          <Link href={`/jersey/${jersey.id}`} className="block w-full h-full">
            {/* Primary image — crossfade on desktop hover only (md:transition-opacity avoids
                GPU layer promotion on mobile which causes compositor tile glitches) */}
            <img
              src={jersey.images[0]}
              alt={jersey.name}
              loading="lazy"
              className={cn(
                'w-full h-full object-cover',
                jersey.images[1] ? 'md:transition-opacity md:duration-500 opacity-100 md:group-hover:opacity-0' : 'opacity-100'
              )}
            />
            {/* Secondary image — desktop crossfade only */}
            {jersey.images[1] && (
              <img
                src={jersey.images[1]}
                alt={jersey.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover md:transition-opacity md:duration-500 opacity-0 md:group-hover:opacity-100"
              />
            )}
          </Link>

          {/* Top-left badges */}
          <div className="absolute top-2 start-2 flex flex-col gap-1.5">
            {jersey.isNew && <span className="badge-new">New</span>}
            {hasDiscount && <span className="badge-sale">-{discountPct}%</span>}
            {jersey.isLimitedEdition && <span className="badge-limited">{t[lang].limited}</span>}
            {jersey.isBestseller && <span className="badge-bestseller">★</span>}
          </div>

          {/* Wishlist btn */}
          <button
            onClick={() => toggleWishlist(jersey.id)}
            className={cn(
              'absolute top-2 end-2 w-8 h-8 rounded-full bg-card/90 flex items-center justify-center transition-colors duration-200',
              inWish ? 'text-red-500' : 'text-muted-foreground hover:text-foreground'
            )}
            aria-label="Toggle wishlist"
          >
            <Heart className={cn('w-4 h-4', inWish ? 'fill-current' : '')} />
          </button>

          {/* Compare btn */}
          <button
            onClick={() => toggleCompare(jersey.id)}
            className={cn(
              'absolute bottom-2 end-2 w-8 h-8 rounded-full bg-card/90 flex items-center justify-center transition-colors duration-200',
              inComp ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
            aria-label="Compare"
          >
            <GitCompare className="w-3.5 h-3.5" />
          </button>

          {/* Quick View overlay (desktop) */}
          <div className={cn(
            'absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent',
            'transition-all duration-300 hidden md:flex',
            hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <button
              onClick={() => setQuickViewOpen(true)}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold text-white bg-black/40 rounded-xl hover:bg-black/60 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              {t[lang].quick_view}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-3 flex flex-col gap-2 flex-1">
          {/* Club + season */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted-foreground font-semibold truncate">
              {jersey.club || jersey.nationalTeam || jersey.competition}
            </span>
            <span className="text-[11px] text-muted-foreground shrink-0">{jersey.season}</span>
          </div>

          {/* Name */}
          <Link href={`/jersey/${jersey.id}`}
            className="text-sm font-bold line-clamp-2 hover:text-primary transition-colors leading-snug">
            {jersey.name}
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-primary text-primary" />
            <span className="text-xs text-muted-foreground">{jersey.rating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({jersey.reviews.length})</span>
            <span className="text-[10px] text-muted-foreground/60 ms-auto">{jersey.brand}</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-black text-primary text-base">{fmt(jersey.price)}</span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">{fmt(jersey.originalPrice!)}</span>
            )}
          </div>

          {/* Sizes */}
          <div className="flex flex-wrap gap-1">
            {SIZE_KEYS.map(s => {
              const status = jersey.sizes[s];
              return (
                <span key={s} className={cn(
                  'text-[10px] font-bold px-1.5 py-0.5 rounded border',
                  status === 'in_stock' ? 'border-border text-muted-foreground' :
                  status === 'low_stock' ? 'border-yellow-500/40 text-yellow-500' :
                  'border-border/40 text-muted-foreground/30 line-through'
                )}>
                  {s}
                </span>
              );
            })}
          </div>

          {/* Add to cart */}
          <button
            onClick={() => handleAddToCart()}
            disabled={!hasStock}
            className={cn(
              'mt-auto flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all duration-200',
              hasStock
                ? added
                  ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                  : 'bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            )}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {!hasStock ? t[lang].out_of_stock : added ? t[lang].added : t[lang].add_to_cart}
          </button>
        </div>
      </div>

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75"
            onClick={() => setQuickViewOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="grid md:grid-cols-2 gap-0">
                <div className="aspect-square overflow-hidden rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none bg-muted">
                  <img src={jersey.images[0]} alt={jersey.name}
                    className="w-full h-full object-cover" />
                </div>
                <div className="p-6 flex flex-col gap-4">
                  <div>
                    <div className="flex gap-2 mb-2">
                      {jersey.isNew && <span className="badge-new">New</span>}
                      {hasDiscount && <span className="badge-sale">-{discountPct}%</span>}
                    </div>
                    <h3 className="font-black text-xl leading-tight">{jersey.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{jersey.season} · {jersey.brand}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-black text-primary">{fmt(jersey.price)}</span>
                    {hasDiscount && (
                      <span className="text-sm text-muted-foreground line-through">{fmt(jersey.originalPrice!)}</span>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wide">{t[lang].size}</p>
                    <div className="flex flex-wrap gap-2">
                      {SIZE_KEYS.map(s => {
                        const status = jersey.sizes[s];
                        const disabled = status === 'out_of_stock';
                        return (
                          <button
                            key={s}
                            disabled={disabled}
                            onClick={() => setSelectedSize(s)}
                            className={cn(
                              'px-3 py-1.5 rounded-lg border text-sm font-bold transition-all',
                              disabled ? 'border-border/40 text-muted-foreground/30 line-through cursor-not-allowed' :
                              selectedSize === s ? 'border-primary bg-primary/15 text-primary' :
                              status === 'low_stock' ? 'border-yellow-500/50 text-yellow-500 hover:border-yellow-500' :
                              'border-border hover:border-primary text-foreground'
                            )}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 mt-auto">
                    <button
                      onClick={() => { handleAddToCart(); setQuickViewOpen(false); }}
                      disabled={!hasStock}
                      className="btn-primary flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {t[lang].add_to_cart}
                    </button>
                    <Link href={`/jersey/${jersey.id}`}
                      onClick={() => setQuickViewOpen(false)}
                      className="btn-outline text-center text-sm">
                      {t[lang].see_more}
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
