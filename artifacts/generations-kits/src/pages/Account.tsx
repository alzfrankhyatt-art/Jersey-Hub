import { useState } from 'react';
import { Link, useParams } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User, Package, Heart, MapPin, Bell, Settings, LogOut,
  Eye, EyeOff, Edit3, Trash2, ShoppingBag, Check,
} from 'lucide-react';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';
import { cn } from '@/lib/utils';
import { getJerseyById } from '@/data/jerseys';
import { ProductCard } from '@/components/ui/product-card';

type Tab = 'login' | 'register' | 'profile' | 'orders' | 'wishlist' | 'addresses' | 'notifications';

const loginSchema = z.object({
  email: z.string().email('بريد إلكتروني غير صحيح / Invalid email'),
  password: z.string().min(6, 'كلمة المرور 6 أحرف على الأقل / Min 6 chars'),
});
const registerSchema = loginSchema.extend({
  name: z.string().min(3, 'الاسم مطلوب / Name required'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'كلمات المرور غير متطابقة / Passwords don\'t match',
  path: ['confirmPassword'],
});

const MOCK_ORDERS = [
  { code: 'GK-001234', date: '2026-07-01', status: 'delivered', items: ['Real Madrid Home 2024/25', 'PSG Away 2023/24'], total: 18500 },
  { code: 'GK-001235', date: '2026-07-10', status: 'shipped', items: ['Argentina 2022 World Cup'], total: 10800 },
  { code: 'GK-001236', date: '2026-07-18', status: 'confirmed', items: ['Bayern Munich Home 2025/26', 'Juventus Third 2024/25'], total: 22000 },
];

const MOCK_NOTIFICATIONS = [
  { id: 1, title: 'وصل حديثاً! / New Arrival!', text: 'تم إضافة قمصان جديدة لموسم 2026 / New 2026 season kits added', time: '2h', read: false },
  { id: 2, title: 'طلبك GK-001234 تم توصيله / Order Delivered', text: 'تم توصيل طلبك بنجاح / Your order has been delivered', time: '1d', read: false },
  { id: 3, title: 'عرض خاص / Special Offer', text: 'خصم 20% على قمصان الأندية الإيطالية / 20% off Serie A kits', time: '3d', read: true },
];

const STATUS_COLORS: Record<string, string> = {
  delivered: 'text-green-400 bg-green-500/10 border-green-500/30',
  shipped: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  confirmed: 'text-primary bg-primary/10 border-primary/30',
  pending: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  cancelled: 'text-red-400 bg-red-500/10 border-red-500/30',
};

const STATUS_LABELS: Record<string, { en: string; ar: string }> = {
  delivered: { en: 'Delivered', ar: 'تم التسليم' },
  shipped: { en: 'Shipped', ar: 'تم الشحن' },
  confirmed: { en: 'Confirmed', ar: 'مؤكد' },
  pending: { en: 'Pending', ar: 'قيد الانتظار' },
  cancelled: { en: 'Cancelled', ar: 'ملغى' },
};

export function Account() {
  const { tab: routeTab } = useParams<{ tab?: Tab }>();
  const { user, login, logout, wishlist, toggleWishlist, lang, isRTL, fmt } = useAppContext();

  const [activeTab, setActiveTab] = useState<Tab>(
    routeTab && ['login','register','profile','orders','wishlist','addresses','notifications'].includes(routeTab)
      ? routeTab as Tab
      : user ? 'profile' : 'login'
  );
  const [showPass, setShowPass] = useState(false);

  const wishItems = wishlist.map(id => getJerseyById(id)).filter(Boolean) as ReturnType<typeof getJerseyById>[];

  const TABS: { key: Tab; icon: React.ElementType; en: string; ar: string }[] = user ? [
    { key: 'profile', icon: User, en: 'Profile', ar: 'الملف' },
    { key: 'orders', icon: Package, en: 'Orders', ar: 'طلباتي' },
    { key: 'wishlist', icon: Heart, en: 'Wishlist', ar: 'المفضلة' },
    { key: 'addresses', icon: MapPin, en: 'Addresses', ar: 'العناوين' },
    { key: 'notifications', icon: Bell, en: 'Notifications', ar: 'الإشعارات' },
  ] : [
    { key: 'login', icon: User, en: 'Login', ar: 'تسجيل الدخول' },
    { key: 'register', icon: User, en: 'Register', ar: 'إنشاء حساب' },
  ];

  // Login form
  const loginForm = useForm({ resolver: zodResolver(loginSchema) });
  const regForm = useForm({ resolver: zodResolver(registerSchema) });

  const onLogin = loginForm.handleSubmit(async data => {
    await new Promise(r => setTimeout(r, 600));
    const name = data.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    login({ id: crypto.randomUUID(), name, email: data.email });
    setActiveTab('profile');
  });

  const onRegister = regForm.handleSubmit(async data => {
    await new Promise(r => setTimeout(r, 600));
    login({ id: crypto.randomUUID(), name: data.name, email: data.email });
    setActiveTab('profile');
  });

  return (
    <div className="page-top min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-black mb-8">{t[lang].my_account}</h1>

        <div className="grid md:grid-cols-[220px_1fr] gap-6">
          {/* Sidebar */}
          <aside className="space-y-1">
            {TABS.map(({ key, icon: Icon, en, ar }) => (
              <button key={key}
                onClick={() => setActiveTab(key as Tab)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors',
                  activeTab === key
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                )}>
                <Icon className="w-4 h-4 shrink-0" />
                {isRTL ? ar : en}
              </button>
            ))}
            {user && (
              <button onClick={() => { logout(); setActiveTab('login'); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors">
                <LogOut className="w-4 h-4" />
                {t[lang].logout}
              </button>
            )}
          </aside>

          {/* Content */}
          <main className="card-base p-6 min-h-[400px]">

            {/* ── LOGIN ── */}
            {activeTab === 'login' && (
              <div className="max-w-sm mx-auto space-y-5">
                <h2 className="font-black text-xl">{t[lang].sign_in}</h2>
                <form onSubmit={onLogin} className="space-y-4">
                  <AField label={t[lang].email} error={loginForm.formState.errors.email?.message}>
                    <input {...loginForm.register('email')} type="email" className="input-base" dir="ltr" placeholder="you@example.com" />
                  </AField>
                  <AField label={t[lang].password} error={loginForm.formState.errors.password?.message}>
                    <div className="relative">
                      <input {...loginForm.register('password')}
                        type={showPass ? 'text' : 'password'} className="input-base pe-10" />
                      <button type="button" onClick={() => setShowPass(v => !v)}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </AField>
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer text-muted-foreground">
                      <input type="checkbox" className="accent-primary" />
                      {isRTL ? 'تذكرني' : 'Remember me'}
                    </label>
                    <button type="button" className="text-primary hover:underline text-xs">
                      {t[lang].forgot_password}
                    </button>
                  </div>
                  <button type="submit" disabled={loginForm.formState.isSubmitting}
                    className="btn-primary w-full flex items-center justify-center gap-2">
                    {loginForm.formState.isSubmitting
                      ? <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      : t[lang].sign_in}
                  </button>
                </form>
                <p className="text-center text-sm text-muted-foreground">
                  {t[lang].no_account}{' '}
                  <button onClick={() => setActiveTab('register')} className="text-primary font-bold hover:underline">
                    {t[lang].sign_up}
                  </button>
                </p>
              </div>
            )}

            {/* ── REGISTER ── */}
            {activeTab === 'register' && (
              <div className="max-w-sm mx-auto space-y-5">
                <h2 className="font-black text-xl">{t[lang].sign_up}</h2>
                <form onSubmit={onRegister} className="space-y-4">
                  <AField label={t[lang].full_name} error={regForm.formState.errors.name?.message}>
                    <input {...regForm.register('name')} className="input-base" placeholder={isRTL ? 'أحمد بلقاسم' : 'Ahmed Belkacem'} />
                  </AField>
                  <AField label={t[lang].email} error={regForm.formState.errors.email?.message}>
                    <input {...regForm.register('email')} type="email" className="input-base" dir="ltr" />
                  </AField>
                  <AField label={t[lang].password} error={regForm.formState.errors.password?.message}>
                    <input {...regForm.register('password')} type={showPass ? 'text' : 'password'} className="input-base" />
                  </AField>
                  <AField label={t[lang].confirm_password} error={regForm.formState.errors.confirmPassword?.message}>
                    <input {...regForm.register('confirmPassword')} type="password" className="input-base" />
                  </AField>
                  <button type="submit" disabled={regForm.formState.isSubmitting}
                    className="btn-primary w-full">{t[lang].sign_up}</button>
                </form>
                <p className="text-center text-sm text-muted-foreground">
                  {t[lang].have_account}{' '}
                  <button onClick={() => setActiveTab('login')} className="text-primary font-bold hover:underline">
                    {t[lang].sign_in}
                  </button>
                </p>
              </div>
            )}

            {/* ── PROFILE ── */}
            {activeTab === 'profile' && user && (
              <div className="max-w-md space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-black text-primary">
                    {user.name[0]}
                  </div>
                  <div>
                    <h2 className="font-black text-xl">{user.name}</h2>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <AField label={t[lang].full_name}>
                    <input defaultValue={user.name} className="input-base" />
                  </AField>
                  <AField label={t[lang].email}>
                    <input defaultValue={user.email} type="email" className="input-base" dir="ltr" />
                  </AField>
                  <AField label={t[lang].phone}>
                    <input defaultValue={user.phone || ''} className="input-base" dir="ltr" placeholder="0791234567" />
                  </AField>
                  <button className="btn-primary flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    {t[lang].save}
                  </button>
                </div>
              </div>
            )}

            {/* ── ORDERS ── */}
            {activeTab === 'orders' && user && (
              <div className="space-y-4">
                <h2 className="font-black text-lg">{t[lang].my_orders}</h2>
                {MOCK_ORDERS.map(order => (
                  <div key={order.code} className="border border-border rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-black">{order.code}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{order.date}</p>
                      </div>
                      <span className={cn('text-xs font-bold px-3 py-1 rounded-full border', STATUS_COLORS[order.status])}>
                        {isRTL ? STATUS_LABELS[order.status].ar : STATUS_LABELS[order.status].en}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-0.5">
                      {order.items.map(item => <p key={item}>• {item}</p>)}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <span className="font-black text-primary">{fmt(order.total)}</span>
                      <Link href="/track" className="text-xs font-bold text-primary hover:underline">
                        {t[lang].track_order} →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── WISHLIST ── */}
            {activeTab === 'wishlist' && (
              <div>
                <h2 className="font-black text-lg mb-5">{t[lang].wishlist} ({wishItems.length})</h2>
                {wishItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-4">
                    <Heart className="w-16 h-16 text-muted-foreground/20" />
                    <p className="text-muted-foreground">{isRTL ? 'قائمتك المفضلة فارغة' : 'Your wishlist is empty'}</p>
                    <Link href="/" className="btn-primary">{t[lang].browse_kits}</Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {wishItems.map(j => j && <ProductCard key={j.id} jersey={j} />)}
                  </div>
                )}
              </div>
            )}

            {/* ── ADDRESSES ── */}
            {activeTab === 'addresses' && user && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-black text-lg">{t[lang].my_addresses}</h2>
                  <button className="btn-outline text-sm py-2 px-4">+ {isRTL ? 'إضافة عنوان' : 'Add Address'}</button>
                </div>
                {[
                  { label: isRTL ? 'المنزل' : 'Home', address: isRTL ? 'حي الإخوة، الجلفة، ولاية الجلفة' : 'Hay El Ikhwa, Djelfa, Wilaya de Djelfa', default: true },
                  { label: isRTL ? 'العمل' : 'Work', address: isRTL ? 'شارع العربي بن مهيدي، قسنطينة' : 'Rue El Arbi Ben M\'hidi, Constantine', default: false },
                ].map(({ label, address, default: isDefault }) => (
                  <div key={label} className="border border-border rounded-xl p-4 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-sm">{label}</span>
                        {isDefault && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30">{isRTL ? 'افتراضي' : 'Default'}</span>}
                      </div>
                      <p className="text-sm text-muted-foreground">{address}</p>
                    </div>
                    <button className="p-2 text-muted-foreground hover:text-foreground">
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* ── NOTIFICATIONS ── */}
            {activeTab === 'notifications' && (
              <div className="space-y-3">
                <h2 className="font-black text-lg">{t[lang].notifications}</h2>
                {MOCK_NOTIFICATIONS.map(n => (
                  <div key={n.id} className={cn('border rounded-xl p-4 transition-colors', n.read ? 'border-border' : 'border-primary/30 bg-primary/5')}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-sm">{n.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{n.text}</p>
                      </div>
                      <span className="text-[10px] text-muted-foreground shrink-0">{n.time}</span>
                    </div>
                    {!n.read && (
                      <div className="flex justify-end mt-2">
                        <span className="w-2 h-2 rounded-full bg-primary" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Auth guard */}
            {['profile','orders','addresses'].includes(activeTab) && !user && (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <User className="w-16 h-16 text-muted-foreground/20" />
                <p className="text-muted-foreground">{isRTL ? 'يجب تسجيل الدخول' : 'Please log in first'}</p>
                <button onClick={() => setActiveTab('login')} className="btn-primary">{t[lang].sign_in}</button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function AField({ label, error, children }: { label: string; error?: string | { message?: string }; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-bold text-muted-foreground mb-1.5 block">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive mt-1">{typeof error === 'string' ? error : error.message}</p>}
    </div>
  );
}
