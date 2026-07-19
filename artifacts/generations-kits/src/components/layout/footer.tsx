import { Link } from 'wouter';
import { MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import { FaWhatsapp, FaFacebook, FaInstagram } from 'react-icons/fa';
import { useAppContext } from '@/hooks/use-app-context';
import { t } from '@/lib/translations';

const SOCIAL = {
  whatsapp: 'https://wa.me/213791933242',
  facebook: 'https://www.facebook.com/share/1ELdPiVF5V/',
  instagram: 'https://www.instagram.com/generations_kits',
};

export function Footer() {
  const { lang, isRTL } = useAppContext();

  return (
    <footer className="bg-card border-t border-border mt-20">
      {/* Newsletter bar */}
      <div className="bg-primary/10 border-b border-primary/20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex-1 text-center md:text-start">
              <h3 className="font-black text-lg">{t[lang].newsletter_title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{t[lang].newsletter_sub}</p>
            </div>
            <form className="flex gap-2 w-full md:w-auto" onSubmit={e => e.preventDefault()}>
              <input
                type="email"
                placeholder={t[lang].newsletter_placeholder}
                className="input-base flex-1 md:w-64"
              />
              <button type="submit" className="btn-primary flex items-center gap-2 whitespace-nowrap">
                {t[lang].newsletter_btn}
                <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-md">
                <img src="/logo.png" alt="Generations Kits" className="w-full h-full object-contain" />
              </div>
              <span className="font-black text-base">
                Generations<span className="text-primary"> Kits</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {isRTL
                ? 'أرشيف قمصان كرة القدم الأصلية من 2000 إلى 2026. متجر متخصص في ولاية الجلفة، نوصل لجميع الولايات.'
                : 'Archive of authentic football kits from 2000 to 2026. Based in Djelfa, delivering to all Algerian wilayas.'
              }
            </p>
            <div className="flex items-center gap-2">
              <a href={SOCIAL.whatsapp} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-[#25D366]/15 text-[#25D366] flex items-center justify-center hover:bg-[#25D366]/25 transition-colors">
                <FaWhatsapp className="w-4 h-4" />
              </a>
              <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-pink-500/15 text-pink-400 flex items-center justify-center hover:bg-pink-500/25 transition-colors">
                <FaInstagram className="w-4 h-4" />
              </a>
              <a href={SOCIAL.facebook} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center hover:bg-blue-500/25 transition-colors">
                <FaFacebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop links */}
          <div className="space-y-3">
            <h4 className="font-black text-sm uppercase tracking-widest text-primary">
              {isRTL ? 'المتجر' : 'Shop'}
            </h4>
            <nav className="space-y-2 text-sm text-muted-foreground">
              {[
                { href: '/search?cat=Clubs', label: isRTL ? 'قمصان الأندية' : 'Club Kits' },
                { href: '/search?cat=National Teams', label: isRTL ? 'المنتخبات' : 'National Teams' },
                { href: '/search?cat=Champions League', label: 'Champions League' },
                { href: '/search?new=true', label: isRTL ? 'وصل حديثاً' : 'New Arrivals' },
                { href: '/search?limited=true', label: isRTL ? 'إصدار محدود' : 'Limited Edition' },
                { href: '/search?sale=true', label: isRTL ? 'العروض' : 'Sale' },
              ].map(({ href, label }) => (
                <Link key={href} href={href}
                  className="block hover:text-foreground hover:translate-x-1 rtl:-translate-x-1 transition-all duration-150">
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Support */}
          <div className="space-y-3">
            <h4 className="font-black text-sm uppercase tracking-widest text-primary">
              {isRTL ? 'الدعم' : 'Support'}
            </h4>
            <nav className="space-y-2 text-sm text-muted-foreground">
              {[
                { href: '/track', label: t[lang].track_order },
                { href: '/account', label: t[lang].my_account },
                { href: '/account/orders', label: t[lang].my_orders },
                { href: `https://wa.me/213791933242`, label: isRTL ? 'تواصل معنا' : 'Contact Us', ext: true },
              ].map(({ href, label, ext }) => (
                ext ? (
                  <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                    className="block hover:text-foreground transition-colors">
                    {label}
                  </a>
                ) : (
                  <Link key={href} href={href}
                    className="block hover:text-foreground transition-colors">
                    {label}
                  </Link>
                )
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="font-black text-sm uppercase tracking-widest text-primary">
              {isRTL ? 'تواصل' : 'Contact'}
            </h4>
            <div className="space-y-3 text-sm text-muted-foreground">
              <a href="https://wa.me/213791933242" target="_blank" rel="noopener noreferrer"
                className="flex items-start gap-2 hover:text-foreground transition-colors">
                <FaWhatsapp className="w-4 h-4 text-[#25D366] mt-0.5 shrink-0" />
                <span dir="ltr">+213 79 193 3242</span>
              </a>
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span dir="ltr">0791 933 212</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>{isRTL ? 'ولاية الجلفة، الجزائر' : 'Wilaya de Djelfa, Algeria'}</span>
              </div>
              <p className="text-xs text-primary/80 font-semibold">
                {isRTL ? '🚚 توصيل لجميع الولايات' : '🚚 Delivery to all wilayas'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Generations Kits. {isRTL ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}</p>
          <p className="text-primary/70">
            {isRTL ? 'الجزائر — الجلفة 🇩🇿' : 'Algeria — Djelfa 🇩🇿'}
          </p>
        </div>
      </div>
    </footer>
  );
}
