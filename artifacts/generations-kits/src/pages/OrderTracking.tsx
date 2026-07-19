import { useState } from 'react';
import { Search, Package, CheckCircle2, Truck, MapPin, Clock, AlertCircle } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';
import { cn } from '@/lib/utils';

interface TrackingOrder {
  code: string;
  items: string[];
  wilaya: string;
  estimatedDate: string;
  currentStep: number;
  steps: { label: string; labelAr: string; date: string; done: boolean; active: boolean }[];
}

const MOCK_ORDERS: Record<string, TrackingOrder> = {
  'GK-001234': {
    code: 'GK-001234',
    items: ['Real Madrid Home 2024/25 (L)', 'PSG Away 2023/24 (M)'],
    wilaya: 'الجلفة',
    estimatedDate: '2026-07-20',
    currentStep: 4,
    steps: [
      { label: 'Order Placed', labelAr: 'تم الطلب', date: '2026-07-01 10:30', done: true, active: false },
      { label: 'Confirmed', labelAr: 'تم التأكيد', date: '2026-07-01 14:00', done: true, active: false },
      { label: 'Packed', labelAr: 'تم التعبئة', date: '2026-07-02 09:15', done: true, active: false },
      { label: 'Shipped', labelAr: 'تم الشحن', date: '2026-07-03 11:30', done: true, active: false },
      { label: 'Delivered', labelAr: 'تم التسليم', date: '2026-07-05 15:20', done: true, active: true },
    ],
  },
  'GK-001235': {
    code: 'GK-001235',
    items: ['Argentina 2022 World Cup (XL)'],
    wilaya: 'وهران',
    estimatedDate: '2026-07-22',
    currentStep: 3,
    steps: [
      { label: 'Order Placed', labelAr: 'تم الطلب', date: '2026-07-10 08:45', done: true, active: false },
      { label: 'Confirmed', labelAr: 'تم التأكيد', date: '2026-07-10 12:30', done: true, active: false },
      { label: 'Packed', labelAr: 'تم التعبئة', date: '2026-07-11 10:00', done: true, active: false },
      { label: 'Shipped', labelAr: 'تم الشحن', date: '2026-07-12 08:20', done: true, active: true },
      { label: 'Delivered', labelAr: 'تم التسليم', date: '', done: false, active: false },
    ],
  },
  'GK-001236': {
    code: 'GK-001236',
    items: ['Bayern Munich Home 2025/26 (L)', 'Juventus Third 2024/25 (M)'],
    wilaya: 'قسنطينة',
    estimatedDate: '2026-07-25',
    currentStep: 1,
    steps: [
      { label: 'Order Placed', labelAr: 'تم الطلب', date: '2026-07-18 16:00', done: true, active: false },
      { label: 'Confirmed', labelAr: 'تم التأكيد', date: '2026-07-18 17:30', done: true, active: true },
      { label: 'Packed', labelAr: 'تم التعبئة', date: '', done: false, active: false },
      { label: 'Shipped', labelAr: 'تم الشحن', date: '', done: false, active: false },
      { label: 'Delivered', labelAr: 'تم التسليم', date: '', done: false, active: false },
    ],
  },
};

const STEP_ICONS = [Package, CheckCircle2, Package, Truck, MapPin];

export function OrderTracking() {
  const { lang, isRTL, fmt } = useAppContext();
  const [code, setCode] = useState('');
  const [result, setResult] = useState<TrackingOrder | 'not_found' | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async () => {
    if (!code.trim()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    const clean = code.trim().toUpperCase();
    setResult(MOCK_ORDERS[clean] || 'not_found');
    setLoading(false);
  };

  return (
    <div className="page-top min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center mx-auto mb-4">
            <Truck className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-black">{t[lang].track_order}</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {isRTL ? 'أدخل رمز الطلب للتتبع' : 'Enter your order code to track it'}
          </p>
        </div>

        {/* Search */}
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={code}
              onChange={e => { setCode(e.target.value); setResult(null); }}
              onKeyDown={e => e.key === 'Enter' && handleTrack()}
              placeholder="GK-001234"
              className="input-base ps-9 py-3 font-mono text-base tracking-widest uppercase"
              dir="ltr"
            />
          </div>
          <button onClick={handleTrack} disabled={loading || !code.trim()}
            className="btn-primary px-6 flex items-center gap-2">
            {loading ? <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : t[lang].track_btn}
          </button>
        </div>

        {/* Demo codes */}
        <p className="text-xs text-muted-foreground text-center mb-8">
          {isRTL ? 'أمثلة: ' : 'Try: '}
          {['GK-001234', 'GK-001235', 'GK-001236'].map((c, i) => (
            <button key={c} onClick={() => { setCode(c); setResult(null); }}
              className="font-mono text-primary hover:underline mx-1">
              {c}
            </button>
          ))}
        </p>

        {/* Result */}
        {result === 'not_found' && (
          <div className="card-base p-8 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
            <div>
              <p className="font-black text-lg">{isRTL ? 'الطلب غير موجود' : 'Order Not Found'}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isRTL ? 'تحقق من رمز الطلب أو تواصل معنا' : 'Check your order code or contact us'}
              </p>
            </div>
            <a href="https://wa.me/213791933242" target="_blank" rel="noopener noreferrer"
              className="btn-whatsapp inline-flex items-center gap-2 mx-auto">
              <FaWhatsapp className="w-4 h-4" />
              {isRTL ? 'تواصل معنا' : 'Contact Us'}
            </a>
          </div>
        )}

        {result && result !== 'not_found' && (
          <div className="card-base p-6 space-y-6">
            {/* Order info */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-black text-xl">{result.code}</p>
                <div className="text-sm text-muted-foreground mt-1 space-y-0.5">
                  {result.items.map(item => <p key={item}>• {item}</p>)}
                </div>
              </div>
              <div className="text-end">
                <p className="text-xs text-muted-foreground">{isRTL ? 'الوجهة' : 'Destination'}</p>
                <p className="font-bold text-sm">{result.wilaya}</p>
                {result.estimatedDate && (
                  <>
                    <p className="text-xs text-muted-foreground mt-1">{isRTL ? 'التوصيل المتوقع' : 'Est. delivery'}</p>
                    <p className="font-bold text-sm text-primary">{result.estimatedDate}</p>
                  </>
                )}
              </div>
            </div>

            {/* Courier */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex items-center gap-3">
              <Truck className="w-5 h-5 text-blue-400 shrink-0" />
              <p className="text-sm font-semibold text-blue-400">
                {isRTL ? 'التوصيل عبر شركة Zaki Express' : 'Delivery via Zaki Express'}
              </p>
            </div>

            {/* Timeline */}
            <div className="space-y-0">
              {result.steps.map((step, i) => {
                const Icon = STEP_ICONS[i];
                const isLast = i === result.steps.length - 1;
                return (
                  <div key={i} className="flex gap-4">
                    {/* Icon + line */}
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors',
                        step.active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : step.done
                          ? 'border-green-500 bg-green-500/15 text-green-400'
                          : 'border-border bg-background text-muted-foreground/30'
                      )}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {!isLast && (
                        <div className={cn('w-0.5 h-8 my-1 rounded-full transition-colors',
                          step.done ? 'bg-green-500/50' : 'bg-border'
                        )} />
                      )}
                    </div>

                    {/* Content */}
                    <div className="pb-6 flex-1 min-w-0 pt-2">
                      <p className={cn('font-bold text-sm',
                        step.active ? 'text-primary' : step.done ? 'text-foreground' : 'text-muted-foreground'
                      )}>
                        {isRTL ? step.labelAr : step.label}
                        {step.active && (
                          <span className="ms-2 text-[10px] font-black bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                            {isRTL ? 'الحالة الحالية' : 'Current'}
                          </span>
                        )}
                      </p>
                      {step.date ? (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {step.date}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground/40 mt-0.5">
                          {isRTL ? 'في انتظار...' : 'Pending…'}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* WhatsApp */}
            <a href={`https://wa.me/213791933242?text=${encodeURIComponent(`مرحباً، أريد الاستفسار عن طلب رقم ${result.code}`)}`}
              target="_blank" rel="noopener noreferrer"
              className="btn-whatsapp w-full flex items-center justify-center gap-2">
              <FaWhatsapp className="w-4 h-4" />
              {isRTL ? 'الاستفسار عن الطلب' : 'Ask about this order'}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
