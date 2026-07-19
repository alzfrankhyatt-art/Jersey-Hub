import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Heart, Search, Menu, X, User, Bell,
  Sun, Moon, ChevronDown, Trash2, Plus, Minus, Globe,
  LogOut, Settings,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';
import { cn } from '@/lib/utils';
import { searchJerseys, getJerseyById } from '@/data/jerseys';
import type { Jersey } from '@/data/jerseys';

const WHATSAPP = '+213791933242';

function buildWhatsAppMessage(cart: ReturnType<typeof useAppContext>['cart'], fmt: (n: number) => string) {
  const lines = cart.map(item => {
    const j = getJerseyById(item.jerseyId);
    return `• ${j?.name ?? item.jerseyId} | ${item.size} | ×${item.quantity} | ${fmt(j?.price ?? 0)}`;
  });
  const total = cart.reduce((s, i) => {
    const j = getJerseyById(i.jerseyId);
    return s + (j?.price ?? 0) * i.quantity;
  }, 0);
  return encodeURIComponent(
    `مرحباً، أريد طلب:\n${lines.join('\n')}\n\nالمجموع: ${fmt(total)}`
  );
}

export function Header() {
  const {
    cart, cartCount, removeFromCart, updateQuantity,
    wishlist, toggleWishlist,
    lang, toggleLang, isRTL, theme, toggleTheme,
    currency, setCurrency, notifCount, user, logout, fmt,
  } = useAppContext();

  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Jersey[]>([]);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location]);

  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const results = searchJerseys({ search: searchQuery }).slice(0, 6);
    setSearchResults(results);
  }, [searchQuery]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 100);
  }, [searchOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Prevent body scroll when drawer/menu open
  useEffect(() => {
    document.body.style.overflow = (cartOpen || wishOpen || mobileOpen) ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [cartOpen, wishOpen, mobileOpen]);

  const cartItems = cart.map(item => ({ ...item, jersey: getJerseyById(item.jerseyId) }));
  const wishItems = wishlist.map(id => getJerseyById(id)).filter(Boolean) as Jersey[];
  const cartTotal = cart.reduce((s, i) => s + (getJerseyById(i.jerseyId)?.price ?? 0) * i.quantity, 0);

  const Overlay = ({ onClose }: { onClose: () => void }) => (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
      onClick={onClose}
    />
  );

  return (
    <>
      <header className={cn(
        'fixed top-0 inset-x-0 z-40 h-[72px] transition-all duration-300',
        scrolled
          ? 'bg-background/90 backdrop-blur-xl border-b border-border shadow-lg'
          : 'bg-background/70 backdrop-blur-md'
      )}>
        <div className="h-full max-w-7xl mx-auto px-4 flex items-center gap-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-md">
              <img src="/logo.png" alt="Generations Kits" className="w-full h-full object-contain" />
            </div>
            <span className="hidden md:block font-black text-base tracking-tight">
              Generations<span className="text-primary"> Kits</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1 mx-auto">
            {[
              { href: '/', label: t[lang].home },
              { href: '/search', label: t[lang].search },
              { href: '/track', label: t[lang].track },
            ].map(({ href, label }) => (
              <Link key={href} href={href}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200',
                  location === href
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                )}>
                {label}
              </Link>
            ))}
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-0.5 ms-auto">
            {/* Search */}
            <div ref={searchRef} className="relative">
              <button
                onClick={() => setSearchOpen(v => !v)}
                className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Search"
              >
                <Search className="w-4.5 h-4.5" />
              </button>
              <AnimatePresence>
                {searchOpen && (
                  <>
                    {/* Mobile backdrop — closes search on tap outside */}
                    <div
                      className="md:hidden fixed inset-0 z-40"
                      onClick={() => setSearchOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -8, scaleY: 0.95 }}
                      animate={{ opacity: 1, y: 0, scaleY: 1 }}
                      exit={{ opacity: 0, y: -8, scaleY: 0.95 }}
                      style={{ transformOrigin: 'top' }}
                      className={cn(
                        'bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-50',
                        // Mobile: fixed full-width panel below header, 8px side margins
                        'fixed top-[72px] left-2 right-2',
                        // Desktop: switch back to absolute, anchored to search icon
                        'md:absolute md:top-full md:mt-2 md:end-0 md:left-auto md:right-auto md:w-[440px]',
                      )}
                    >
                      <div className="p-3">
                        <div className="relative">
                          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                          <input
                            ref={searchInputRef}
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder={isRTL ? 'ابحث عن قميص، نادٍ، موسم...' : 'Search jersey, club, season…'}
                            className="input-base ps-9 pe-9 py-2.5 text-sm w-full"
                            autoComplete="off"
                            onKeyDown={e => {
                              if (e.key === 'Enter' && searchQuery.trim()) {
                                window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
                                setSearchOpen(false);
                              }
                              if (e.key === 'Escape') setSearchOpen(false);
                            }}
                          />
                          {searchQuery && (
                            <button
                              onClick={() => setSearchQuery('')}
                              className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              aria-label="Clear search"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      {searchResults.length > 0 && (
                        <div className="border-t border-border max-h-[60vh] overflow-y-auto">
                          {searchResults.map(j => (
                            <Link key={j.id} href={`/jersey/${j.id}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center gap-3 p-3 hover:bg-secondary transition-colors">
                              <img src={j.images[0]} alt={j.name} loading="lazy"
                                className="w-10 h-12 object-cover rounded-lg bg-muted shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold line-clamp-1">{j.name}</p>
                                <p className="text-xs text-muted-foreground">{j.season} · {j.brand}</p>
                              </div>
                              <span className="text-sm font-bold text-primary shrink-0">{fmt(j.price)}</span>
                            </Link>
                          ))}
                          <div className="p-3 border-t border-border">
                            <Link href={`/search?q=${encodeURIComponent(searchQuery)}`}
                              onClick={() => setSearchOpen(false)}
                              className="btn-primary w-full flex items-center justify-center text-sm py-2.5">
                              {isRTL ? `عرض كل النتائج` : 'View all results'}
                            </Link>
                          </div>
                        </div>
                      )}
                      {searchQuery && searchResults.length === 0 && (
                        <p className="p-4 text-sm text-muted-foreground text-center">{t[lang].no_results}</p>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Language toggle */}
            <button
              onClick={toggleLang}
              className="hidden md:flex p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors items-center gap-1 text-xs font-bold"
              aria-label="Toggle language"
            >
              <Globe className="w-4 h-4" />
              <span>{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>

            {/* Currency */}
            <div className="relative hidden md:block">
              <button
                onClick={() => setCurrencyOpen(v => !v)}
                className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors flex items-center gap-1 text-xs font-bold"
              >
                {currency}
                <ChevronDown className="w-3 h-3" />
              </button>
              <AnimatePresence>
                {currencyOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                    className="absolute top-full mt-1 end-0 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden w-24"
                  >
                    {(['DZD', 'USD', 'EUR'] as const).map(c => (
                      <button key={c} onClick={() => { setCurrency(c); setCurrencyOpen(false); }}
                        className={cn('w-full px-4 py-2 text-sm font-bold hover:bg-secondary transition-colors text-start',
                          currency === c ? 'text-primary' : 'text-foreground'
                        )}>
                        {c}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme */}
            <button
              onClick={toggleTheme}
              className="hidden md:flex p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <Link href="/account/notifications"
              className="hidden md:flex relative p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <Bell className="w-4.5 h-4.5" />
              {notifCount > 0 && (
                <span className="absolute top-1.5 end-1.5 w-2 h-2 bg-primary rounded-full" />
              )}
            </Link>

            {/* Wishlist */}
            <button
              onClick={() => setWishOpen(true)}
              className="relative p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label={t[lang].wishlist}
            >
              <Heart className="w-4.5 h-4.5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] bg-primary text-primary-foreground text-[10px] font-black rounded-full flex items-center justify-center px-0.5">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label={t[lang].cart}
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] bg-primary text-primary-foreground text-[10px] font-black rounded-full flex items-center justify-center px-0.5">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User */}
            <Link href={user ? '/account/profile' : '/account/login'}
              className="hidden md:flex p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              {user ? (
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center text-[10px] font-black text-primary-foreground">
                  {user.name[0].toUpperCase()}
                </div>
              ) : (
                <User className="w-4.5 h-4.5" />
              )}
            </Link>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ── CART DRAWER ────────────────────────────────────────── */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <Overlay onClose={() => setCartOpen(false)} />
            <motion.aside
              initial={{ x: isRTL ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? '-100%' : '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className={cn(
                'fixed top-0 bottom-0 w-full max-w-[400px] bg-card border-border z-60 flex flex-col',
                isRTL ? 'start-0 border-e' : 'end-0 border-s'
              )}
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h2 className="font-black text-lg">{t[lang].your_cart} ({cartCount})</h2>
                <button onClick={() => setCartOpen(false)}
                  className="p-2 rounded-xl hover:bg-secondary transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cartItems.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
                  <ShoppingBag className="w-16 h-16 text-muted-foreground/30" />
                  <p className="text-muted-foreground">{t[lang].empty_cart}</p>
                  <Link href="/search" onClick={() => setCartOpen(false)}
                    className="btn-primary text-sm">
                    {t[lang].browse_kits}
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-border">
                    {cartItems.map(({ jerseyId, size, quantity, jersey }) => (
                      <div key={`${jerseyId}-${size}`} className="flex gap-3 p-4">
                        <Link href={`/jersey/${jerseyId}`} onClick={() => setCartOpen(false)}
                          className="w-16 h-20 rounded-xl overflow-hidden bg-muted shrink-0">
                          <img src={jersey?.images[0]} alt={jersey?.name}
                            className="w-full h-full object-cover" loading="lazy" />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold line-clamp-2">{jersey?.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{size} · {jersey?.season}</p>
                          <p className="text-sm font-black text-primary mt-1">{fmt(jersey?.price ?? 0)}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <button onClick={() => updateQuantity(jerseyId, size, quantity - 1)}
                              className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center hover:bg-border transition-colors">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-sm font-bold">{quantity}</span>
                            <button onClick={() => updateQuantity(jerseyId, size, quantity + 1)}
                              className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center hover:bg-border transition-colors">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <button onClick={() => removeFromCart(jerseyId, size)}
                          className="p-1.5 text-muted-foreground hover:text-destructive transition-colors self-start">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground text-sm">{t[lang].total}</span>
                      <span className="font-black text-primary text-lg">{fmt(cartTotal)}</span>
                    </div>
                    <Link href="/checkout" onClick={() => setCartOpen(false)}
                      className="btn-primary w-full text-center block text-sm">
                      {t[lang].checkout_btn}
                    </Link>
                    <a
                      href={`https://wa.me/${WHATSAPP}?text=${buildWhatsAppMessage(cart, fmt)}`}
                      target="_blank" rel="noopener noreferrer"
                      className="btn-whatsapp w-full flex items-center justify-center gap-2 text-sm">
                      <FaWhatsapp className="w-4 h-4" />
                      {t[lang].confirm_whatsapp}
                    </a>
                  </div>
                </>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── WISHLIST DRAWER ─────────────────────────────────────── */}
      <AnimatePresence>
        {wishOpen && (
          <>
            <Overlay onClose={() => setWishOpen(false)} />
            <motion.aside
              initial={{ x: isRTL ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? '-100%' : '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className={cn(
                'fixed top-0 bottom-0 w-full max-w-[380px] bg-card border-border z-60 flex flex-col',
                isRTL ? 'start-0 border-e' : 'end-0 border-s'
              )}
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h2 className="font-black text-lg">{t[lang].wishlist} ({wishItems.length})</h2>
                <button onClick={() => setWishOpen(false)}
                  className="p-2 rounded-xl hover:bg-secondary transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {wishItems.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
                  <Heart className="w-16 h-16 text-muted-foreground/30" />
                  <p className="text-muted-foreground">{isRTL ? 'قائمتك المفضلة فارغة' : 'Your wishlist is empty'}</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-border">
                  {wishItems.map(j => (
                    <div key={j.id} className="flex gap-3 p-4">
                      <Link href={`/jersey/${j.id}`} onClick={() => setWishOpen(false)}
                        className="w-14 h-18 rounded-xl overflow-hidden bg-muted shrink-0">
                        <img src={j.images[0]} alt={j.name}
                          className="w-full h-full object-cover" loading="lazy" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold line-clamp-2">{j.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{j.season}</p>
                        <p className="text-sm font-black text-primary mt-1">{fmt(j.price)}</p>
                      </div>
                      <button onClick={() => toggleWishlist(j.id)}
                        className="p-1.5 text-primary hover:text-muted-foreground transition-colors self-start">
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── MOBILE MENU ────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <Overlay onClose={() => setMobileOpen(false)} />
            <motion.nav
              initial={{ x: isRTL ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? '-100%' : '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className={cn(
                'fixed top-0 bottom-0 w-[280px] bg-card z-60 flex flex-col',
                isRTL ? 'start-0' : 'end-0'
              )}
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <span className="font-black text-base">Generations<span className="text-primary"> Kits</span></span>
                <button onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-xl hover:bg-secondary transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-1">
                {[
                  { href: '/', label: t[lang].home },
                  { href: '/search', label: t[lang].search },
                  { href: '/cart', label: t[lang].cart },
                  { href: '/account', label: t[lang].account },
                  { href: '/track', label: t[lang].track },
                ].map(({ href, label }) => (
                  <Link key={href} href={href}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-sm font-semibold">
                    {label}
                  </Link>
                ))}

                <div className="pt-4 border-t border-border space-y-2">
                  <button onClick={toggleLang}
                    className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-sm font-semibold">
                    <Globe className="w-4 h-4 text-muted-foreground" />
                    {lang === 'ar' ? 'English' : 'العربية'}
                  </button>
                  <button onClick={toggleTheme}
                    className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-sm font-semibold">
                    {theme === 'dark' ? <Sun className="w-4 h-4 text-muted-foreground" /> : <Moon className="w-4 h-4 text-muted-foreground" />}
                    {theme === 'dark' ? (isRTL ? 'الوضع النهاري' : 'Light Mode') : (isRTL ? 'الوضع الليلي' : 'Dark Mode')}
                  </button>
                  {user ? (
                    <button onClick={() => { logout(); setMobileOpen(false); }}
                      className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-sm font-semibold text-destructive">
                      <LogOut className="w-4 h-4" />
                      {t[lang].logout}
                    </button>
                  ) : (
                    <Link href="/account/login"
                      className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-sm font-semibold">
                      <User className="w-4 h-4 text-muted-foreground" />
                      {t[lang].login}
                    </Link>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-border">
                <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer"
                  className="btn-whatsapp w-full flex items-center justify-center gap-2 text-sm">
                  <FaWhatsapp className="w-4 h-4" />
                  WhatsApp
                </a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
