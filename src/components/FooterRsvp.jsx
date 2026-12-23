import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUp, Heart, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import CraftedByCredit from './CraftedByCredit';
import { CornerOrnament, FloralToran, GoldDivider } from './MandalaDecor';

export default function FooterRsvp({ guest }) {
  const { lang, t } = useLanguage();
  const tr = t.rsvp;
  const footerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start 95%', 'end 100%'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 22 });
  const scale = useTransform(smoothProgress, [0, 1], [0.88, 1]);
  const rotateX = useTransform(smoothProgress, [0, 1], [10, 0]);
  const y = useTransform(smoothProgress, [0, 1], [48, 0]);
  const opacity = useTransform(smoothProgress, [0, 0.3, 1], [0.35, 0.94, 1]);

  const prefilledMessage = tr.whatsappMessage(guest.isGeneral ? '' : guest.names);
  const whatsappUrl = `https://wa.me/917043611905?text=${encodeURIComponent(prefilledMessage)}`;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="rsvp" ref={footerRef} className="relative z-10 pt-2 pb-16 sm:pb-20 px-4 scroll-mt-24">
      <div className="mx-auto max-w-4xl perspective-stage">
        <motion.div
          style={{
            scale,
            rotateX,
            y,
            opacity,
            transformStyle: 'preserve-3d',
            willChange: 'transform, opacity',
            backfaceVisibility: 'hidden',
          }}
          className="relative rounded-[30px] bg-gradient-to-b from-[#550F1E] via-[#3F0914] to-[#29040C] px-6 py-10 sm:px-10 sm:py-12 text-center text-[#FAF4E8] shadow-[0_28px_75px_rgba(46,7,15,0.45)] border border-[#C89B3C]/65 overflow-hidden"
        >
          <FloralToran className="absolute -top-1 left-0 right-0 opacity-85" />
          <div className="pointer-events-none absolute inset-2.5 rounded-[22px] border border-[#C89B3C]/35" />
          <CornerOrnament className="pointer-events-none absolute top-4 left-4 w-8 h-8 text-[#E8C97A]/80" />
          <CornerOrnament className="pointer-events-none absolute top-4 right-4 w-8 h-8 text-[#E8C97A]/80" flipX />
          <CornerOrnament className="pointer-events-none absolute bottom-4 left-4 w-8 h-8 text-[#E8C97A]/80" flipY />
          <CornerOrnament className="pointer-events-none absolute bottom-4 right-4 w-8 h-8 text-[#E8C97A]/80" flipX flipY />

          <div className="relative z-10 mx-auto max-w-xl pt-4">
            <motion.div
              animate={{ scale: [1, 1.14, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E8C97A]/15 border border-[#E8C97A]/45"
            >
              <Heart className="w-6 h-6 text-[#E8C97A]" aria-hidden="true" />
            </motion.div>

            <p className="mt-4 font-serif-royal italic text-xl sm:text-2xl text-[#FAF4E8] leading-relaxed">
              {tr.closingQuote}
            </p>

            <GoldDivider className="my-6" />

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C97A]">
                {tr.complimentsLabel}
              </p>
              <p className="mt-2 font-serif-royal text-lg sm:text-xl text-[#FAF4E8] font-medium">
                {tr.complimentsNames}
              </p>
            </div>

            <div className="mt-7 rounded-2xl border border-[#E8C97A]/40 bg-white/7 px-5 py-6 backdrop-blur-sm shadow-inner">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8C97A]">
                {tr.rsvpLabel}
              </p>
              <p className="mt-1.5 font-serif-royal text-2xl font-semibold text-[#FAF4E8]">
                {tr.contactName}
              </p>
              <a
                href="tel:+917043611905"
                className="mt-1 inline-flex items-center gap-2 text-base sm:text-lg font-medium text-[#E8C97A] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C97A] rounded"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>+91 7043611905</span>
              </a>

              <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
                <motion.a
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cursor-pointer w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C89B3C] via-[#F4D88A] to-[#C89B3C] px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#2B1116] shadow-[0_10px_28px_rgba(232,201,122,0.3)] hover:brightness-105 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{tr.whatsappBtn}</span>
                </motion.a>

                <a
                  href="tel:+917043611905"
                  className="cursor-pointer w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8C97A]/65 px-5 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#FAF4E8] hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C97A]"
                >
                  <Phone className="w-4 h-4 text-[#E8C97A]" aria-hidden="true" />
                  <span>{tr.callBtn}</span>
                </a>
              </div>
            </div>

            <p
              className={`mt-6 gold-foil-text-light ${
                lang === 'en'
                  ? 'font-script text-4xl leading-[1.35] px-4 pt-2 pb-1.5'
                  : 'font-serif-royal text-3xl font-bold leading-snug py-1'
              }`}
            >
              {tr.coupleFooter}
            </p>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#FAF4E8]/75">
              {tr.dateCityFooter}
            </p>

            <button
              type="button"
              onClick={scrollToTop}
              className="mt-5 cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#E8C97A]/40 bg-white/5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8C97A] hover:bg-white/12 transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr.backToTop}</span>
            </button>

            <div className="mt-7 pt-5 border-t border-[#E8C97A]/20">
              <CraftedByCredit variant="dark" />
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
