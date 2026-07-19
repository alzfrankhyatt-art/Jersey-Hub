import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, ShoppingBag, CreditCard, Truck, X } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useAppContext } from '@/hooks/use-app-context';
import { t, wilayas } from '@/lib/translations';
import { cn } from '@/lib/utils';
import { getJerseyById } from '@/data/jerseys';

const schema = z.object({
  fullName: z.string().min(3, 'الاسم مطلوب / Name required'),
  phone: z.string().regex(/^(05|06|07)\d{8}$/, 'رقم هاتف غير صحيح / Invalid phone'),
  email: z.string().email().optional().or(z.literal('')),
  wilaya: z.string().min(1, 'الولاية مطلوبة / Wilaya required'),
  city: z.string().min(2, 'البلدية مطلوبة / City required'),
  address: z.string().min(5, 'العنوان مطلوب / Address required'),
  notes: z.string().optional(),
  payment: z.enum(['cod', 'bank']),
});

type FormData = z.infer<typeof schema>;

function generateOrderCode() {
  return `GK-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function Checkout() {
  const { cart, clearCart, coupon, couponDiscount, fmt, lang, isRTL } = useAppContext();
  const [, navigate] = useLocation();
  const [success, setSuccess] = useState(false);
  const [orderCode, setOrderCode] = useState('');

  const cartItems = cart.map(i => ({ ...i, jersey: getJerseyById(i.jerseyId) })).filter(i => i.jersey);
  const subtotal = cartItems.reduce((s, { jersey, quantity }) => s + jersey!.price * quantity, 0);
  const discountAmount = coupon ? Math.round(subtotal * couponDiscount / 100) : 0;
  const total = subtotal - discountAmount;

  useEffect(() => {
    if (cart.length === 0 && !success) navigate('/');
  }, [cart.length, success]);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { payment: 'cod' },
  });

  const payment = watch('payment');

  const onSubmit = async (data: FormData) => {
    await new Promise(r => setTimeout(r, 800));
    const code = generateOrderCode();
    setOrderCode(code);
    setSuccess(true);
    clearCart();
  };

  const waMsg = () => {
    const lines = cartItems.map(({ jersey, size, quantity }) =>
      `• ${jersey!.name} | ${size} | ×${quantity} | ${fmt(jersey!.price)}`
    );
    return encodeURIComponent(`مرحباً، أريد الطلب:\n${lines.join('\n')}\nالمجموع: ${fmt(total)}`);
  };

  // Success modal
  if (success) {
    return (
      <div className="page-top min-h-screen flex items-center justify-center p-4">
        <div className="card-base p-8 max-w-md w-full text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-green-400" />
          </div>
          <div>
            <h2 className="text-2xl font-black mb-2">{isRTL ? 'تم إرسال طلبك!' : 'Order Placed!'}</h2>
            <p className="text-muted-foreground text-sm">
              {isRTL
                ? `طلبك ${orderCode} قيد المعالجة. سنتواصل معك قريباً عبر واتساب.`
                : `Your order ${orderCode} is being processed. We'll contact you via WhatsApp.`}
            </p>
          </div>
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
            <p className="text-xs text-muted-foreground mb-1">{isRTL ? 'رمز الطلب' : 'Order Code'}</p>
            <p className="text-2xl font-black text-primary tracking-widest">{orderCode}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/track" className="btn-primary w-full text-center">
              {isRTL ? 'تتبع طلبي' : 'Track My Order'}
            </Link>
            <a href={`https://wa.me/213791933242?text=${encodeURIComponent(`مرحباً، رقم طلبي هو ${orderCode}`)}`}
              target="_blank" rel="noopener noreferrer"
              className="btn-whatsapp w-full flex items-center justify-center gap-2">
              <FaWhatsapp className="w-4 h-4" />
              WhatsApp
            </a>
            <Link href="/" className="btn-ghost text-center text-sm">{isRTL ? 'العودة للمتجر' : 'Back to Shop'}</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-top min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-black mb-8">{t[lang].checkout}</h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Customer info */}
              <div className="card-base p-6 space-y-4">
                <h2 className="font-black text-base">{t[lang].customer_info}</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label={t[lang].full_name} error={errors.fullName?.message}>
                    <input {...register('fullName')} className="input-base" placeholder={isRTL ? 'أحمد بلقاسم' : 'Ahmed Belkacem'} />
                  </Field>
                  <Field label={t[lang].phone} error={errors.phone?.message}>
                    <input {...register('phone')} className="input-base" placeholder="0791234567" dir="ltr" />
                  </Field>
                  <Field label={t[lang].email} className="sm:col-span-2">
                    <input {...register('email')} type="email" className="input-base" placeholder="email@example.com" dir="ltr" />
                  </Field>
                </div>
              </div>

              {/* Delivery info */}
              <div className="card-base p-6 space-y-4">
                <h2 className="font-black text-base flex items-center gap-2">
                  <Truck className="w-4 h-4 text-primary" />
                  {isRTL ? 'معلومات التوصيل' : 'Delivery Info'}
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label={t[lang].wilaya} error={errors.wilaya?.message}>
                    <select {...register('wilaya')} className="input-base appearance-none cursor-pointer">
                      <option value="">{isRTL ? 'اختر الولاية' : 'Select wilaya'}</option>
                      {wilayas.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </Field>
                  <Field label={t[lang].city} error={errors.city?.message}>
                    <input {...register('city')} className="input-base" placeholder={isRTL ? 'عين وسارة' : 'Ain Oussera'} />
                  </Field>
                  <Field label={t[lang].address} className="sm:col-span-2" error={errors.address?.message}>
                    <input {...register('address')} className="input-base" placeholder={isRTL ? 'حي، شارع، رقم المبنى' : 'Street, building number'} />
                  </Field>
                  <Field label={t[lang].notes} className="sm:col-span-2">
                    <textarea {...register('notes')} className="input-base resize-none" rows={2}
                      placeholder={isRTL ? 'ملاحظات إضافية للتوصيل...' : 'Additional delivery notes…'} />
                  </Field>
                </div>
              </div>

              {/* Payment */}
              <div className="card-base p-6 space-y-4">
                <h2 className="font-black text-base flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-primary" />
                  {t[lang].payment}
                </h2>
                <div className="space-y-3">
                  {[
                    { value: 'cod', label: t[lang].cod, icon: '💵', desc: isRTL ? 'تدفع عند استلام الطلب' : 'Pay when you receive' },
                    { value: 'bank', label: t[lang].bank_transfer, icon: '🏦', desc: isRTL ? 'تحويل بنكي أو CCP' : 'Bank transfer or CCP' },
                  ].map(opt => (
                    <label key={opt.value}
                      className={cn(
                        'flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all',
                        payment === opt.value ? 'border-primary bg-primary/10' : 'border-border hover:border-border/60'
                      )}>
                      <input type="radio" {...register('payment')} value={opt.value} className="accent-primary" />
                      <span className="text-lg">{opt.icon}</span>
                      <div>
                        <p className="font-bold text-sm">{opt.label}</p>
                        <p className="text-xs text-muted-foreground">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {payment === 'bank' && (
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-sm">
                    <p className="font-bold text-blue-400 mb-2">{isRTL ? 'تفاصيل التحويل:' : 'Transfer Details:'}</p>
                    <p className="text-muted-foreground">CCP: <span className="font-mono font-bold">12345678 / Clé: 99</span></p>
                    <p className="text-muted-foreground mt-1">{isRTL ? 'أرسل إيصال الدفع عبر واتساب بعد التحويل.' : 'Send payment receipt via WhatsApp after transfer.'}</p>
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="flex flex-col gap-3">
                <button type="submit" disabled={isSubmitting}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base">
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  {isSubmitting ? (isRTL ? 'جارٍ الإرسال...' : 'Placing order…') : t[lang].place_order}
                </button>
                <a href={`https://wa.me/213791933242?text=${waMsg()}`}
                  target="_blank" rel="noopener noreferrer"
                  className="btn-whatsapp w-full flex items-center justify-center gap-2">
                  <FaWhatsapp className="w-4 h-4" />
                  {isRTL ? 'أو اطلب عبر واتساب' : 'Or order via WhatsApp'}
                </a>
              </div>
            </div>

            {/* Order summary */}
            <div>
              <div className="card-base p-5 sticky top-24 space-y-4">
                <h2 className="font-black">{t[lang].order_summary}</h2>
                <div className="space-y-3 divide-y divide-border">
                  {cartItems.map(({ jerseyId, size, quantity, jersey }) => (
                    <div key={`${jerseyId}-${size}`} className="flex gap-3 pt-3 first:pt-0">
                      <div className="w-12 h-15 rounded-lg overflow-hidden bg-muted shrink-0">
                        <img src={jersey!.images[0]} alt={jersey!.name}
                          loading="lazy" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold line-clamp-2">{jersey!.name}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{size} × {quantity}</p>
                      </div>
                      <p className="text-xs font-black text-primary shrink-0">{fmt(jersey!.price * quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 border-t border-border pt-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t[lang].subtotal}</span>
                    <span>{fmt(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>{isRTL ? 'خصم' : 'Discount'} ({coupon})</span>
                      <span>-{fmt(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t[lang].shipping}</span>
                    <span className="text-xs text-muted-foreground">{t[lang].shipping_calc}</span>
                  </div>
                  <div className="flex justify-between font-black text-base pt-1 border-t border-border">
                    <span>{t[lang].total}</span>
                    <span className="text-primary">{fmt(total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children, className }: {
  label: string; error?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={className}>
      <label className="text-xs font-bold text-muted-foreground mb-1.5 block">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}
