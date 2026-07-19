import { useState } from 'react';
import { Link } from 'wouter';
import { ShoppingBag, Trash2, Plus, Minus, Tag, ArrowRight, X, Check } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';
import { cn } from '@/lib/utils';
import { getJerseyById, jerseys } from '@/data/jerseys';
import { ProductCard } from '@/components/ui/product-card';

export function Cart() {
  const {
    cart, removeFromCart, updateQuantity, clearCart, fmt, lang, isRTL,
    coupon, couponDiscount, applyCoupon, removeCoupon,
  } = useAppContext();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const cartItems = cart.map(item => ({ ...item, jersey: getJerseyById(item.jerseyId) })).filter(i => i.jersey);
  const subtotal = cartItems.reduce((s, { jersey, quantity }) => s + (jersey!.price * quantity), 0);
  const discountAmount = coupon ? Math.round(subtotal * couponDiscount / 100) : 0;
  const total = subtotal - discountAmount;

  // Recommended — random 4
  const recommended = jerseys.filter(j => j.isFeatured || j.isBestseller).slice(0, 4);

  const buildWAMessage = () => {
    const lines = cartItems.map(({ jersey, size, quantity }) =>
      `• ${jersey!.name} | ${size} | ×${quantity} | ${fmt(jersey!.price)}`
    );
    return encodeURIComponent(
      `مرحباً، أريد الطلب التالي:\n${lines.join('\n')}\n\nالمجموع: ${fmt(total)}`
    );
  };

  const handleApplyCoupon = () => {
    setCouponError('');
    setCouponSuccess('');
    if (!couponInput.trim()) return;
    const ok = applyCoupon(couponInput.trim());
    if (ok) {
      setCouponSuccess(isRTL ? `تم تطبيق كود الخصم (${couponDiscount || VALID_DISCOUNT(couponInput)}%)` : `Coupon applied!`);
      setCouponInput('');
    } else {
      setCouponError(isRTL ? 'كود الخصم غير صحيح' : 'Invalid coupon code');
    }
  };

  function VALID_DISCOUNT(code: string) {
    const map: Record<string, number> = { GK10: 10, GK20: 20, DZFOOT: 15, WELCOME: 5 };
    return map[code.toUpperCase()] || 0;
  }

  if (cartItems.length === 0) {
    return (
      <div className="page-top min-h-screen flex flex-col items-center justify-center gap-6 px-4">
        <ShoppingBag className="w-20 h-20 text-muted-foreground/20" />
        <div className="text-center">
          <h2 className="text-2xl font-black mb-2">{t[lang].empty_cart}</h2>
          <p className="text-muted-foreground text-sm">{isRTL ? 'أضف بعض القمصان لتبدأ' : 'Add some jerseys to get started'}</p>
        </div>
        <Link href="/" className="btn-primary px-10">{t[lang].browse_kits}</Link>
      </div>
    );
  }

  return (
    <div className="page-top min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-black">{t[lang].your_cart} ({cartItems.length})</h1>
          <button onClick={clearCart}
            className="text-sm text-muted-foreground hover:text-destructive flex items-center gap-1.5 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
            {isRTL ? 'مسح الكل' : 'Clear all'}
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            {cartItems.map(({ jerseyId, size, quantity, jersey }) => (
              <div key={`${jerseyId}-${size}`}
                className="card-base p-4 flex gap-4">
                <Link href={`/jersey/${jerseyId}`}
                  className="w-20 h-24 rounded-xl overflow-hidden bg-muted shrink-0">
                  <img src={jersey!.images[0]} alt={jersey!.name}
                    loading="lazy" className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/jersey/${jerseyId}`}
                      className="font-bold text-sm line-clamp-2 hover:text-primary transition-colors">
                      {jersey!.name}
                    </Link>
                    <button onClick={() => removeFromCart(jerseyId, size)}
                      className="p-1 text-muted-foreground hover:text-destructive transition-colors shrink-0">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-muted-foreground">
                    <span>{jersey!.season}</span>
                    <span>{jersey!.brand}</span>
                    <span className="px-2 py-0.5 bg-secondary rounded-md font-bold text-foreground">{size}</span>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQuantity(jerseyId, size, quantity - 1)}
                        className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-border transition-colors">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-black text-sm">{quantity}</span>
                      <button onClick={() => updateQuantity(jerseyId, size, quantity + 1)}
                        className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-border transition-colors">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-end">
                      <p className="font-black text-primary text-base">{fmt(jersey!.price * quantity)}</p>
                      {quantity > 1 && (
                        <p className="text-[10px] text-muted-foreground">{fmt(jersey!.price)} × {quantity}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground pt-2 transition-colors w-fit">
              <ArrowRight className={cn('w-4 h-4', isRTL ? '' : 'rotate-180')} />
              {t[lang].continue_shopping}
            </Link>
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <div className="card-base p-5 space-y-4">
              <h2 className="font-black text-lg">{t[lang].order_summary}</h2>

              {/* Coupon */}
              <div>
                <label className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  {t[lang].coupon}
                </label>
                {coupon ? (
                  <div className="flex items-center justify-between p-2.5 bg-green-500/10 border border-green-500/30 rounded-xl">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-400" />
                      <span className="text-sm font-bold text-green-400">{coupon} (-{couponDiscount}%)</span>
                    </div>
                    <button onClick={removeCoupon} className="text-muted-foreground hover:text-foreground">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={e => { setCouponInput(e.target.value); setCouponError(''); }}
                      onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                      placeholder="GK10"
                      className="input-base flex-1 py-2.5 text-sm uppercase"
                    />
                    <button onClick={handleApplyCoupon}
                      className="px-4 py-2.5 bg-secondary rounded-xl text-sm font-bold hover:bg-border transition-colors">
                      {t[lang].apply}
                    </button>
                  </div>
                )}
                {couponError && <p className="text-xs text-destructive mt-1">{couponError}</p>}
                {couponSuccess && <p className="text-xs text-green-400 mt-1">{couponSuccess}</p>}
              </div>

              {/* Breakdown */}
              <div className="space-y-2.5 pt-2 border-t border-border">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t[lang].subtotal}</span>
                  <span className="font-semibold">{fmt(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-400">{isRTL ? 'خصم' : 'Discount'} ({coupon})</span>
                    <span className="text-green-400 font-bold">-{fmt(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t[lang].shipping}</span>
                  <span className="text-muted-foreground text-xs">{t[lang].shipping_calc}</span>
                </div>
                <div className="flex justify-between font-black text-lg pt-2 border-t border-border">
                  <span>{t[lang].total}</span>
                  <span className="text-primary">{fmt(total)}</span>
                </div>
              </div>

              <Link href="/checkout" className="btn-primary w-full flex items-center justify-center gap-2">
                {t[lang].checkout_btn}
                <ArrowRight className={cn('w-4 h-4', isRTL ? 'rotate-180' : '')} />
              </Link>
              <a
                href={`https://wa.me/213791933242?text=${buildWAMessage()}`}
                target="_blank" rel="noopener noreferrer"
                className="btn-whatsapp w-full flex items-center justify-center gap-2 text-sm">
                <FaWhatsapp className="w-4 h-4" />
                {t[lang].confirm_whatsapp}
              </a>
            </div>

            {/* Promo codes hint */}
            <div className="card-base p-4">
              <p className="text-xs font-bold text-muted-foreground mb-2">{isRTL ? 'أكواد الخصم المتاحة:' : 'Available promo codes:'}</p>
              <div className="flex flex-wrap gap-1.5">
                {['GK10', 'GK20', 'DZFOOT', 'WELCOME'].map(code => (
                  <button key={code}
                    onClick={() => { setCouponInput(code); setCouponError(''); }}
                    className="text-[10px] font-black px-2 py-1 bg-primary/10 text-primary rounded-md border border-primary/20 hover:bg-primary/20 transition-colors">
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recommended */}
        {recommended.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">{t[lang].recommended}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
              {recommended.map(j => <ProductCard key={j.id} jersey={j} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
