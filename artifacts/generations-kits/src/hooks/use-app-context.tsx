import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Lang } from '@/lib/translations';

export interface CartItem {
  jerseyId: string;
  size: string;
  quantity: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

export type Currency = 'DZD' | 'USD' | 'EUR';
export type Theme = 'dark' | 'light';

// Currency conversion rates (approximate, DZD as base)
export const CURRENCY_RATES: Record<Currency, number> = {
  DZD: 1,
  USD: 0.0074,
  EUR: 0.0068,
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  DZD: 'دج',
  USD: '$',
  EUR: '€',
};

export function formatPrice(priceInDZD: number, currency: Currency): string {
  const converted = priceInDZD * CURRENCY_RATES[currency];
  const symbol = CURRENCY_SYMBOLS[currency];
  if (currency === 'DZD') {
    return `${Math.round(converted).toLocaleString('fr-DZ')} ${symbol}`;
  }
  return `${symbol}${converted.toFixed(2)}`;
}

interface AppContextType {
  // Cart
  cart: CartItem[];
  addToCart: (jerseyId: string, size: string, quantity?: number) => void;
  removeFromCart: (jerseyId: string, size: string) => void;
  updateQuantity: (jerseyId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (jerseyId: string) => void;
  isInWishlist: (jerseyId: string) => boolean;

  // Compare
  compareList: string[];
  toggleCompare: (jerseyId: string) => void;
  isInCompare: (jerseyId: string) => boolean;
  clearCompare: () => void;

  // Recently Viewed
  recentlyViewed: string[];
  addToRecentlyViewed: (jerseyId: string) => void;

  // Language
  lang: Lang;
  toggleLang: () => void;
  isRTL: boolean;

  // Currency
  currency: Currency;
  setCurrency: (c: Currency) => void;
  fmt: (price: number) => string;

  // Theme
  theme: Theme;
  toggleTheme: () => void;

  // User auth (localStorage-based simulation)
  user: AppUser | null;
  login: (user: AppUser) => void;
  logout: () => void;

  // Coupon
  coupon: string | null;
  couponDiscount: number;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  // Notifications
  notifCount: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const VALID_COUPONS: Record<string, number> = {
  'GK10': 10,
  'GK20': 20,
  'DZFOOT': 15,
  'WELCOME': 5,
};

function readLS<T>(key: string, fallback: T): T {
  try {
    const s = localStorage.getItem(key);
    return s ? JSON.parse(s) : fallback;
  } catch { return fallback; }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => readLS('gk_cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => readLS('gk_wishlist', []));
  const [compareList, setCompareList] = useState<string[]>(() => readLS('gk_compare', []));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => readLS('gk_recent', []));
  const [lang, setLang] = useState<Lang>(() => readLS('gk_lang', 'ar'));
  const [currency, setCurrencyState] = useState<Currency>(() => readLS('gk_currency', 'DZD'));
  const [theme, setTheme] = useState<Theme>(() => readLS('gk_theme', 'dark'));
  const [user, setUser] = useState<AppUser | null>(() => readLS('gk_user', null));
  const [coupon, setCoupon] = useState<string | null>(() => readLS('gk_coupon', null));
  const [couponDiscount, setCouponDiscount] = useState<number>(() => readLS('gk_coupon_discount', 0));

  // Persist
  useEffect(() => { localStorage.setItem('gk_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('gk_wishlist', JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { localStorage.setItem('gk_compare', JSON.stringify(compareList)); }, [compareList]);
  useEffect(() => { localStorage.setItem('gk_recent', JSON.stringify(recentlyViewed)); }, [recentlyViewed]);
  useEffect(() => { localStorage.setItem('gk_lang', JSON.stringify(lang)); }, [lang]);
  useEffect(() => { localStorage.setItem('gk_currency', JSON.stringify(currency)); }, [currency]);
  useEffect(() => { localStorage.setItem('gk_theme', JSON.stringify(theme)); }, [theme]);
  useEffect(() => { localStorage.setItem('gk_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('gk_coupon', JSON.stringify(coupon)); }, [coupon]);
  useEffect(() => { localStorage.setItem('gk_coupon_discount', JSON.stringify(couponDiscount)); }, [couponDiscount]);

  // Apply theme to root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('light-mode', theme === 'light');
    root.setAttribute('data-theme', theme);
  }, [theme]);

  // Apply RTL
  useEffect(() => {
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  // Cart
  const addToCart = useCallback((jerseyId: string, size: string, quantity = 1) => {
    setCart(prev => {
      const idx = prev.findIndex(i => i.jerseyId === jerseyId && i.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { jerseyId, size, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((jerseyId: string, size: string) => {
    setCart(prev => prev.filter(i => !(i.jerseyId === jerseyId && i.size === size)));
  }, []);

  const updateQuantity = useCallback((jerseyId: string, size: string, quantity: number) => {
    if (quantity <= 0) { removeFromCart(jerseyId, size); return; }
    setCart(prev => prev.map(i => (i.jerseyId === jerseyId && i.size === size) ? { ...i, quantity } : i));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((t, i) => t + i.quantity, 0);

  // Wishlist
  const toggleWishlist = useCallback((id: string) => {
    setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }, []);
  const isInWishlist = useCallback((id: string) => wishlist.includes(id), [wishlist]);

  // Compare (max 3)
  const toggleCompare = useCallback((id: string) => {
    setCompareList(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);
  const isInCompare = useCallback((id: string) => compareList.includes(id), [compareList]);
  const clearCompare = useCallback(() => setCompareList([]), []);

  // Recently viewed (max 20)
  const addToRecentlyViewed = useCallback((id: string) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(x => x !== id);
      return [id, ...filtered].slice(0, 20);
    });
  }, []);

  // Language
  const toggleLang = useCallback(() => {
    setLang(prev => prev === 'en' ? 'ar' : 'en');
  }, []);

  // Currency
  const setCurrency = useCallback((c: Currency) => setCurrencyState(c), []);
  const fmt = useCallback((price: number) => formatPrice(price, currency), [currency]);

  // Theme
  const toggleTheme = useCallback(() => setTheme(prev => prev === 'dark' ? 'light' : 'dark'), []);

  // Auth
  const login = useCallback((u: AppUser) => setUser(u), []);
  const logout = useCallback(() => setUser(null), []);

  // Coupon
  const applyCoupon = useCallback((code: string): boolean => {
    const discount = VALID_COUPONS[code.toUpperCase()];
    if (discount) {
      setCoupon(code.toUpperCase());
      setCouponDiscount(discount);
      return true;
    }
    return false;
  }, []);
  const removeCoupon = useCallback(() => {
    setCoupon(null);
    setCouponDiscount(0);
  }, []);

  const notifCount = 2; // Static demo

  return (
    <AppContext.Provider value={{
      cart, addToCart, removeFromCart, updateQuantity, clearCart, cartCount,
      wishlist, toggleWishlist, isInWishlist,
      compareList, toggleCompare, isInCompare, clearCompare,
      recentlyViewed, addToRecentlyViewed,
      lang, toggleLang, isRTL: lang === 'ar',
      currency, setCurrency, fmt,
      theme, toggleTheme,
      user, login, logout,
      coupon, couponDiscount, applyCoupon, removeCoupon,
      notifCount,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
