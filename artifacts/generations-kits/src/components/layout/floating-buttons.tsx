import { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';

export function FloatingButtons() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <div className="fixed bottom-6 end-5 z-45 flex flex-col items-center gap-3">
      {/* Scroll-to-top — pure CSS opacity transition, no Framer Motion.
          motion.button with scale:0.5→1 + AnimatePresence was promoting this
          fixed element to a GPU compositor layer on every scroll past 300px,
          causing horizontal seam lines against scrolling page content. */}
      <button
        onClick={scrollTop}
        aria-label="Back to top"
        style={{
          opacity: showTop ? 1 : 0,
          transform: showTop ? 'scale(1)' : 'scale(0.5)',
          pointerEvents: showTop ? 'auto' : 'none',
          transition: 'opacity 0.2s ease, transform 0.2s ease',
        }}
        className="w-11 h-11 bg-secondary border border-border rounded-full flex items-center justify-center shadow-lg hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-200"
      >
        <ChevronUp className="w-5 h-5" />
      </button>

      {/* WhatsApp FAB */}
      <a
        href="https://wa.me/213791933242?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D8%8C%20%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20%D9%82%D9%85%D9%8A%D8%B5"
        target="_blank"
        rel="noopener noreferrer"
        className="w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-xl hover:bg-[#20bd5a] transition-colors duration-200"
        aria-label="WhatsApp"
      >
        <FaWhatsapp className="w-7 h-7 text-white" />
      </a>
    </div>
  );
}
