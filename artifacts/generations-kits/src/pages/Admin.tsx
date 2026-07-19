import { useState, useMemo } from 'react';
import { useParams } from 'wouter';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid,
} from 'recharts';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Star, Tag, Settings,
  TrendingUp, DollarSign, Eye, Lock, LogOut, Search, ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { jerseys } from '@/data/jerseys';
import { useAppContext } from '@/hooks/use-app-context';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'customers' | 'reviews' | 'discounts' | 'settings';

const ADMIN_PASSWORD = 'admin123';

const MONTHLY_SALES = [
  { month: 'Jan', sales: 320000, orders: 42 },
  { month: 'Feb', sales: 480000, orders: 63 },
  { month: 'Mar', sales: 390000, orders: 51 },
  { month: 'Apr', sales: 610000, orders: 78 },
  { month: 'May', sales: 520000, orders: 67 },
  { month: 'Jun', sales: 780000, orders: 95 },
  { month: 'Jul', sales: 920000, orders: 118 },
];

const MOCK_ORDERS = [
  { code: 'GK-001240', customer: 'أحمد بلقاسم', wilaya: 'الجلفة', items: 2, total: 18500, status: 'delivered', date: '2026-07-15' },
  { code: 'GK-001239', customer: 'Mohamed K.', wilaya: 'Alger', items: 1, total: 9800, status: 'shipped', date: '2026-07-16' },
  { code: 'GK-001238', customer: 'عمر تواتي', wilaya: 'وهران', items: 3, total: 31200, status: 'confirmed', date: '2026-07-17' },
  { code: 'GK-001237', customer: 'Karim N.', wilaya: 'Constantine', items: 1, total: 12500, status: 'pending', date: '2026-07-18' },
  { code: 'GK-001236', customer: 'بلال عريبي', wilaya: 'قسنطينة', items: 2, total: 22000, status: 'confirmed', date: '2026-07-18' },
];

const MOCK_CUSTOMERS = [
  { name: 'أحمد بلقاسم', email: 'ahmed@ex.com', phone: '0791234567', orders: 5, total: 72000, joined: '2025-12-01' },
  { name: 'Mohamed K.', email: 'mk@ex.com', phone: '0551234567', orders: 3, total: 38500, joined: '2026-01-15' },
  { name: 'عمر تواتي', email: 'ot@ex.com', phone: '0661234567', orders: 7, total: 95000, joined: '2025-11-10' },
  { name: 'Yacine M.', email: 'ym@ex.com', phone: '0791111111', orders: 2, total: 21000, joined: '2026-03-20' },
  { name: 'بلال عريبي', email: 'ba@ex.com', phone: '0562222222', orders: 4, total: 54000, joined: '2026-02-08' },
];

const VALID_COUPONS = [
  { code: 'GK10', discount: 10, uses: 24, active: true },
  { code: 'GK20', discount: 20, uses: 8, active: true },
  { code: 'DZFOOT', discount: 15, uses: 16, active: true },
  { code: 'WELCOME', discount: 5, uses: 45, active: true },
];

const STATUS_COLORS: Record<string, string> = {
  delivered: 'text-green-400 bg-green-500/10 border-green-500/30',
  shipped: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  confirmed: 'text-primary bg-primary/10 border-primary/30',
  pending: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  cancelled: 'text-red-400 bg-red-500/10 border-red-500/30',
};

const SIDEBAR_TABS: { key: AdminTab; label: string; icon: React.ElementType }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'orders', label: 'Orders', icon: ShoppingCart },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'reviews', label: 'Reviews', icon: Star },
  { key: 'discounts', label: 'Discounts', icon: Tag },
  { key: 'settings', label: 'Settings', icon: Settings },
];

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string; sub: string; icon: React.ElementType; color: string;
}) {
  return (
    <div className="card-base p-5">
      <div className="flex items-start justify-between">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', color)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-2xl font-black mt-3">{value}</p>
      <p className="text-sm font-semibold mt-0.5">{label}</p>
      <p className="text-xs text-muted-foreground mt-1">{sub}</p>
    </div>
  );
}

export function Admin() {
  const { tab: routeTab } = useParams<{ tab?: AdminTab }>();
  const { fmt } = useAppContext();

  const [authed, setAuthed] = useState(() => localStorage.getItem('gk_admin') === '1');
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>(
    routeTab && SIDEBAR_TABS.find(t => t.key === routeTab) ? routeTab : 'dashboard'
  );
  const [productSearch, setProductSearch] = useState('');
  const [productPage, setProductPage] = useState(0);
  const PROD_PER_PAGE = 20;

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return jerseys;
    const q = productSearch.toLowerCase();
    return jerseys.filter(j =>
      j.name.toLowerCase().includes(q) || (j.club || j.nationalTeam || '').toLowerCase().includes(q) || j.brand.toLowerCase().includes(q)
    );
  }, [productSearch]);

  const pagedProducts = filteredProducts.slice(productPage * PROD_PER_PAGE, (productPage + 1) * PROD_PER_PAGE);
  const totalPages = Math.ceil(filteredProducts.length / PROD_PER_PAGE);

  const handleLogin = () => {
    if (passInput === ADMIN_PASSWORD) {
      localStorage.setItem('gk_admin', '1');
      setAuthed(true);
    } else {
      setPassError('Incorrect password');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('gk_admin');
    setAuthed(false);
  };

  if (!authed) {
    return (
      <div className="page-top min-h-screen flex items-center justify-center p-4">
        <div className="card-base p-8 w-full max-w-sm space-y-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-black">Admin Login</h1>
          <div className="space-y-3 text-start">
            <input
              type="password"
              value={passInput}
              onChange={e => { setPassInput(e.target.value); setPassError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="Password"
              className="input-base"
            />
            {passError && <p className="text-xs text-destructive">{passError}</p>}
            <p className="text-xs text-muted-foreground">Hint: admin123</p>
            <button onClick={handleLogin} className="btn-primary w-full">Sign In</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-top min-h-screen flex">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-card border-e border-border shrink-0 sticky top-[72px] h-[calc(100vh-72px)] overflow-y-auto">
        <div className="p-4 border-b border-border">
          <p className="font-black text-sm">Admin Panel</p>
          <p className="text-xs text-muted-foreground">Generations Kits</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {SIDEBAR_TABS.map(({ key, label, icon: Icon }) => (
            <button key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors',
                activeTab === key ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}>
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-x-auto p-4 md:p-6 min-w-0">
        {/* Mobile tab bar */}
        <div className="md:hidden flex gap-1 overflow-x-auto scrollbar-hide mb-4 pb-1">
          {SIDEBAR_TABS.map(({ key, label, icon: Icon }) => (
            <button key={key}
              onClick={() => setActiveTab(key)}
              className={cn('shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors',
                activeTab === key ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'
              )}>
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* ── DASHBOARD ── */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <h1 className="text-xl font-black">Dashboard</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard label="Total Sales" value="4,520,000 دج" sub="+18% this month" icon={DollarSign} color="bg-primary/15 text-primary" />
              <StatCard label="Total Orders" value="514" sub="+23 this week" icon={ShoppingCart} color="bg-blue-500/15 text-blue-400" />
              <StatCard label="Products" value={jerseys.length.toString()} sub="26 seasons" icon={Package} color="bg-purple-500/15 text-purple-400" />
              <StatCard label="Customers" value="182" sub="+12 this month" icon={Users} color="bg-green-500/15 text-green-400" />
            </div>

            {/* Chart */}
            <div className="card-base p-5">
              <h2 className="font-black mb-4">Monthly Sales (DZD)</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={MONTHLY_SALES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ background: 'hsl(0 0% 9%)', border: '1px solid hsl(0 0% 14%)', borderRadius: 12, fontSize: 12 }}
                    formatter={(v: number) => [`${v.toLocaleString('fr-DZ')} دج`, 'Sales']}
                  />
                  <Bar dataKey="sales" fill="hsl(43 65% 52%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Recent orders */}
            <div className="card-base p-5">
              <h2 className="font-black mb-4">Recent Orders</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      {['Order', 'Customer', 'Wilaya', 'Items', 'Total', 'Status', 'Date'].map(h => (
                        <th key={h} className="pb-3 text-start text-xs font-bold text-muted-foreground pe-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {MOCK_ORDERS.map(o => (
                      <tr key={o.code} className="hover:bg-secondary/30 transition-colors">
                        <td className="py-3 pe-4 font-mono font-bold text-xs">{o.code}</td>
                        <td className="py-3 pe-4 font-semibold">{o.customer}</td>
                        <td className="py-3 pe-4 text-muted-foreground">{o.wilaya}</td>
                        <td className="py-3 pe-4">{o.items}</td>
                        <td className="py-3 pe-4 font-bold text-primary">{fmt(o.total)}</td>
                        <td className="py-3 pe-4">
                          <span className={cn('text-[10px] font-black px-2 py-1 rounded-full border', STATUS_COLORS[o.status])}>
                            {o.status}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground text-xs">{o.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── PRODUCTS ── */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h1 className="text-xl font-black">Products ({filteredProducts.length})</h1>
              <button className="btn-primary text-sm py-2 px-4">+ Add Product</button>
            </div>
            <div className="relative">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input value={productSearch} onChange={e => { setProductSearch(e.target.value); setProductPage(0); }}
                placeholder="Search products…" className="input-base ps-9" />
            </div>
            <div className="card-base overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr className="border-b border-border">
                    {['Image', 'Name', 'Brand', 'Price', 'Stock', 'Flags', 'Actions'].map(h => (
                      <th key={h} className="p-3 text-start text-xs font-bold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pagedProducts.map(j => {
                    const totalStock = Object.values(j.sizes).filter(s => s !== 'out_of_stock').length;
                    return (
                      <tr key={j.id} className="hover:bg-secondary/30 transition-colors">
                        <td className="p-3">
                          <img src={j.images[0]} alt={j.name} loading="lazy"
                            className="w-10 h-12 object-cover rounded-lg bg-muted" />
                        </td>
                        <td className="p-3 font-semibold text-xs max-w-[200px]">
                          <p className="line-clamp-2">{j.name}</p>
                          <p className="text-muted-foreground font-normal">{j.season}</p>
                        </td>
                        <td className="p-3 text-muted-foreground text-xs">{j.brand}</td>
                        <td className="p-3 font-bold text-primary text-xs">{fmt(j.price)}</td>
                        <td className="p-3">
                          <span className={cn('text-[10px] font-bold px-2 py-1 rounded-full border',
                            totalStock >= 3 ? 'text-green-400 bg-green-500/10 border-green-500/30' :
                            totalStock > 0 ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' :
                            'text-red-400 bg-red-500/10 border-red-500/30'
                          )}>
                            {totalStock === 0 ? 'OOS' : `${totalStock}/5`}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-1 flex-wrap">
                            {j.isNew && <span className="badge-new">N</span>}
                            {j.isBestseller && <span className="badge-bestseller">★</span>}
                            {j.isLimitedEdition && <span className="badge-limited">L</span>}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-1">
                            <button className="p-1.5 rounded-lg bg-secondary hover:bg-border transition-colors" title="View">
                              <Eye className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            <div className="flex items-center justify-between text-sm">
              <p className="text-muted-foreground">
                Showing {productPage * PROD_PER_PAGE + 1}–{Math.min((productPage + 1) * PROD_PER_PAGE, filteredProducts.length)} of {filteredProducts.length}
              </p>
              <div className="flex gap-2">
                <button onClick={() => setProductPage(p => Math.max(0, p - 1))} disabled={productPage === 0}
                  className="btn-outline text-xs py-1.5 px-3 disabled:opacity-40">← Prev</button>
                <button onClick={() => setProductPage(p => Math.min(totalPages - 1, p + 1))} disabled={productPage >= totalPages - 1}
                  className="btn-outline text-xs py-1.5 px-3 disabled:opacity-40">Next →</button>
              </div>
            </div>
          </div>
        )}

        {/* ── ORDERS ── */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h1 className="text-xl font-black">Orders</h1>
            <div className="card-base overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr className="border-b border-border">
                    {['Order', 'Customer', 'Wilaya', 'Items', 'Total', 'Status', 'Date'].map(h => (
                      <th key={h} className="p-3 text-start text-xs font-bold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {MOCK_ORDERS.map(o => (
                    <tr key={o.code}>
                      <td className="p-3 font-mono font-bold text-xs">{o.code}</td>
                      <td className="p-3">{o.customer}</td>
                      <td className="p-3 text-muted-foreground">{o.wilaya}</td>
                      <td className="p-3">{o.items}</td>
                      <td className="p-3 font-bold text-primary">{fmt(o.total)}</td>
                      <td className="p-3">
                        <select defaultValue={o.status}
                          className="text-[10px] font-bold px-2 py-1 rounded-full border bg-transparent cursor-pointer"
                          style={{ colorScheme: 'dark' }}>
                          {['pending','confirmed','packed','shipped','delivered','cancelled'].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 text-muted-foreground text-xs">{o.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── CUSTOMERS ── */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <h1 className="text-xl font-black">Customers ({MOCK_CUSTOMERS.length})</h1>
            <div className="card-base overflow-x-auto">
              <table className="w-full text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-border">
                    {['Name', 'Email', 'Phone', 'Orders', 'Total Spent', 'Joined'].map(h => (
                      <th key={h} className="p-3 text-start text-xs font-bold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {MOCK_CUSTOMERS.map(c => (
                    <tr key={c.email} className="hover:bg-secondary/30">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-black text-primary shrink-0">
                            {c.name[0]}
                          </div>
                          <span className="font-semibold text-xs">{c.name}</span>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground text-xs" dir="ltr">{c.email}</td>
                      <td className="p-3 text-xs" dir="ltr">{c.phone}</td>
                      <td className="p-3 font-bold">{c.orders}</td>
                      <td className="p-3 font-bold text-primary text-xs">{fmt(c.total)}</td>
                      <td className="p-3 text-muted-foreground text-xs">{c.joined}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── REVIEWS ── */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <h1 className="text-xl font-black">Reviews</h1>
            <div className="space-y-3">
              {jerseys.slice(0, 8).flatMap(j => j.reviews.slice(0, 1)).map((r, i) => (
                <div key={r.id} className="card-base p-4 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-black text-primary shrink-0">
                    {r.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-sm">{r.name}</span>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, si) => (
                          <span key={si} className={cn('text-[10px]', si < r.rating ? 'text-primary' : 'text-muted-foreground/30')}>★</span>
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">{r.date}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.text}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button className="text-[10px] font-bold px-2 py-1 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors">✓</button>
                    <button className="text-[10px] font-bold px-2 py-1 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── DISCOUNTS ── */}
        {activeTab === 'discounts' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-black">Discount Codes</h1>
              <button className="btn-primary text-sm py-2 px-4">+ Add Coupon</button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {VALID_COUPONS.map(c => (
                <div key={c.code} className="card-base p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <span className="font-mono font-black text-xl text-primary">{c.code}</span>
                    <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full border',
                      c.active ? 'text-green-400 bg-green-500/10 border-green-500/30' : 'text-muted-foreground border-border'
                    )}>
                      {c.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-3xl font-black">{c.discount}%</p>
                  <p className="text-xs text-muted-foreground">{c.uses} uses</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SETTINGS ── */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-lg">
            <h1 className="text-xl font-black">Website Settings</h1>
            <div className="card-base p-5 space-y-4">
              <h2 className="font-black">Store Info</h2>
              {[
                { label: 'Store Name', defaultValue: 'Generations Kits' },
                { label: 'WhatsApp', defaultValue: '+213791933242' },
                { label: 'Instagram', defaultValue: 'https://www.instagram.com/generations_kits' },
                { label: 'Facebook', defaultValue: 'https://www.facebook.com/share/1ELdPiVF5V/' },
                { label: 'Phone', defaultValue: '0791933212' },
                { label: 'Location', defaultValue: 'Wilaya de Djelfa, Algeria' },
              ].map(({ label, defaultValue }) => (
                <div key={label}>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">{label}</label>
                  <input defaultValue={defaultValue} className="input-base text-sm" />
                </div>
              ))}
              <button className="btn-primary text-sm">Save Settings</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
