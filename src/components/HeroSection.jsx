import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import { CalendarHeart, ChevronDown, HeartHandshake, MapPin, RotateCcw, Sparkles } from 'lucide-react';
import bridePhoto from '../../assets/images/bride.jpeg';
import groomPhoto from '../../assets/images/groom.jpeg';
import couplePhotoDefault from '../../assets/images/couple.jpeg';
import { useLanguage } from '../context/LanguageContext';
import { scrollToSection } from '../utils/scrollToSection';
import { CornerOrnament, FloralToran, GoldDivider, MandalaSvg } from './MandalaDecor';

// Optional override if user adds assets/images/couple-photo.(jpg|jpeg|png|webp)
const customCouplePhotos = import.meta.glob('../../assets/images/couple-photo.*', {
  eager: true,
  import: 'default',
});
const couplePhoto = Object.values(customCouplePhotos)[0] || couplePhotoDefault;

const TARGET_DATE_MS = new Date('2027-02-15T18:30:00+05:30').getTime();

function getTimeRemaining() {
  const diff = Math.max(0, TARGET_DATE_MS - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: diff === 0 };
}

function LiveCountdownUnit({ value, label, pad = 2 }) {
  const formatted = pad > 0 ? String(value).padStart(pad, '0') : String(value);

  return (
    <div className="flex flex-col items-center rounded-xl border border-[#C89B3C]/55 bg-[#FFFDF8] px-2.5 py-2 sm:px-4 sm:py-2.5 shadow-xs min-w-[58px] sm:min-w-[74px]">
      <div className="relative h-7 sm:h-9 w-full overflow-hidden flex items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={{ y: 14, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -14, opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="block font-serif-royal text-2xl sm:text-3xl font-bold text-[#4A0D18] tabular-nums leading-none"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1 block text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A162A]">
        {label}
      </span>
    </div>
  );
}

function GoldenHeartIcon({ filled = false, className = 'w-5 h-5' }) {
  const gradId = `goldHeart-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="2" y1="3" x2="22" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF6C3" />
          <stop offset="50%" stopColor="#F4D88A" />
          <stop offset="100%" stopColor="#C89B3C" />
        </linearGradient>
      </defs>
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={filled ? `url(#${gradId})` : 'none'}
        stroke={`url(#${gradId})`}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HeroSection({ guest, onReplayWelcome }) {
  const { lang, t } = useLanguage();
  const [countdown, setCountdown] = useState(getTimeRemaining);
  const [liked, setLiked] = useState(false);
  const [heartPulseKey, setHeartPulseKey] = useState(0);
  const [heartBursts, setHeartBursts] = useState([]);
  const [photoHeartKey, setPhotoHeartKey] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );
  const heroRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  // Heavy designer scroll parallax transforms
  const cardScale = useTransform(smoothScroll, [0, 1], [1, 0.88]);
  const cardRotateX = useTransform(smoothScroll, [0, 1], [0, -9]);
  const cardY = useTransform(smoothScroll, [0, 1], [0, -40]);
  const cardOpacity = useTransform(smoothScroll, [0, 0.85, 1], [1, 0.85, 0.45]);

  const brideX = useTransform(smoothScroll, [0, 1], [0, -56]);
  const brideRotate = useTransform(smoothScroll, [0, 1], [0, -6]);
  const groomX = useTransform(smoothScroll, [0, 1], [0, 56]);
  const groomRotate = useTransform(smoothScroll, [0, 1], [0, 6]);
  const coupleZoom = useTransform(smoothScroll, [0, 1], [1, 1.08]);
  const heroMandalaRotate = useTransform(smoothScroll, [0, 1], [0, 180]);

  // Real-time 1-second ticking countdown
  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(getTimeRemaining());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const spawnGoldenHearts = () => {
    const batchId = Date.now() + Math.random();
    const particles = Array.from({ length: 12 }, (_, i) => ({
      id: `${batchId}-${i}`,
      x: (Math.random() - 0.5) * 110,
      y: -(55 + Math.random() * 95),
      scale: 0.65 + Math.random() * 0.8,
      rotate: (Math.random() - 0.5) * 44,
      delay: i * 0.03,
      dur: 0.85 + Math.random() * 0.45,
    }));
    setHeartBursts((prev) => [...prev.slice(-48), ...particles]);
    setTimeout(() => {
      setHeartBursts((prev) => prev.filter((p) => !String(p.id).startsWith(String(batchId))));
    }, 1500);
  };

  const handleHeartButtonClick = () => {
    setLiked(true);
    setHeartPulseKey((k) => k + 1);
    spawnGoldenHearts();
  };

  const handlePhotoDoubleTap = () => {
    setLiked(true);
    setHeartPulseKey((k) => k + 1);
    setPhotoHeartKey((k) => k + 1);
    spawnGoldenHearts();
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className={`relative overflow-hidden pt-5 pb-4 sm:pt-8 sm:pb-6 px-4 ${
        isDesktop ? 'perspective-stage' : ''
      }`}
    >
      {/* Scroll-Driven Circular Mandala Behind Hero */}
      <motion.div
        aria-hidden="true"
        style={{ rotate: heroMandalaRotate }}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] sm:w-[820px] sm:h-[820px] text-[#C89B3C]/26"
      >
        <MandalaSvg className="w-full h-full" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Top Personalized Welcome Badge + Replay Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-2.5 mb-5"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C89B3C]/70 bg-[#FFFDF8]/95 px-4 py-1.5 text-sm font-medium text-[#4A0D18] shadow-sm">
            <Sparkles className="w-4 h-4 text-[#C89B3C]" aria-hidden="true" />
            {guest.isGeneral ? (
              <strong className="font-semibold text-[#3D0813]">{t.hero.warmestWelcomeGeneral}</strong>
            ) : (
              <span>
                {t.hero.warmestWelcome}{' '}
                <strong className="font-semibold text-[#3D0813]">{guest.names}</strong>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onReplayWelcome}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#C89B3C]/50 bg-[#FFFDF8]/90 px-3.5 py-1.5 text-xs font-medium text-[#4A1C24] hover:text-[#3D0813] hover:border-[#C89B3C] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.hero.replayWelcome}</span>
          </button>
        </motion.div>

        {/* Royal Palace Arch Invitation Card */}
        <motion.div
          style={{
            scale: cardScale,
            ...(isDesktop ? { rotateX: cardRotateX } : {}),
            y: cardY,
            opacity: cardOpacity,
            willChange: 'transform, opacity',
          }}
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-[30px] bg-[#FAF2E2] bg-card-silk royal-card-shadow overflow-hidden"
        >
          {/* Top Maroon Velvet Crest Strip + Swaying Toran */}
          <div className="relative bg-gradient-to-r from-[#3D0813] via-[#661224] to-[#3D0813] px-4 pt-3 pb-7 text-center border-b-2 border-[#C89B3C]">
            <p className="font-serif-royal text-[11px] sm:text-xs uppercase tracking-[0.32em] text-[#F4D88A] font-semibold">
              {t.hero.crestTitle}
            </p>
            <FloralToran className="absolute -bottom-5 left-0 right-0" />
          </div>

          <div className="relative px-5 pt-10 pb-9 sm:px-10 sm:pt-12 sm:pb-12">
            {/* Decorative Inner Border & Corner Ornaments */}
            <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-[#C89B3C]/45" />
            <CornerOrnament className="pointer-events-none absolute top-4 left-4 w-9 h-9 text-[#C89B3C]" />
            <CornerOrnament className="pointer-events-none absolute top-4 right-4 w-9 h-9 text-[#C89B3C]" flipX />
            <CornerOrnament className="pointer-events-none absolute bottom-4 left-4 w-9 h-9 text-[#C89B3C]" flipY />
            <CornerOrnament className="pointer-events-none absolute bottom-4 right-4 w-9 h-9 text-[#C89B3C]" flipX flipY />

            <div className="relative z-10 mx-auto max-w-3xl text-center">
              {/* Hosts — Mobile-First Large, Crisp & High-Contrast */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="mx-auto max-w-2xl rounded-2xl bg-[#FFFDF8]/72 px-4 py-3 sm:px-6 sm:py-4 shadow-[0_2px_16px_rgba(255,253,248,0.85)]"
              >
                <p className="font-serif-royal text-xl sm:text-2xl md:text-[26px] font-bold text-[#3D0813] leading-snug">
                  {t.hero.hosts}
                </p>
                <p className="mt-1.5 font-serif-royal text-base sm:text-lg md:text-xl font-medium italic text-[#4A1C24] leading-relaxed">
                  {t.hero.requestLine}
                </p>
              </motion.div>

              <GoldDivider className="my-5" />

              {/* Bride & Groom Real Portraits + Names with Scroll Parallax */}
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-6 md:gap-5 mt-3">
                {/* Bride Column */}
                <motion.div
                  style={{ x: brideX, rotate: brideRotate }}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.75, delay: 0.2 }}
                  className="flex flex-col items-center"
                >
                  <div className="relative w-40 h-48 sm:w-44 sm:h-52 rounded-t-[90px] rounded-b-2xl p-1.5 bg-gradient-to-b from-[#F4D88A] via-[#C89B3C] to-[#8C6219] shadow-[0_14px_30px_rgba(58,8,18,0.22)]">
                    <div className="w-full h-full rounded-t-[84px] rounded-b-xl overflow-hidden bg-[#4A0D18]">
                      <img
                        src={bridePhoto}
                        alt={t.hero.brideName}
                        style={{
                          objectPosition: '50% 62%',
                          transform: 'scale(1.38)',
                          transformOrigin: '68% 52%',
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <h1
                    className={`mt-2 gold-shimmer-text leading-[1.28] px-4 pt-1.5 pb-1 ${
                      lang === 'en'
                        ? 'font-script text-5xl sm:text-5xl'
                        : 'font-serif-royal text-3xl sm:text-4xl font-bold'
                    }`}
                  >
                    {t.hero.brideName}
                  </h1>
                  <p className="mt-1 font-serif-royal text-sm sm:text-base font-semibold text-[#4A1C24] bg-[#FFFDF8]/75 rounded-lg px-2.5 py-0.5">
                    {t.hero.brideParents}
                  </p>
                </motion.div>

                {/* Center "Weds" Crest */}
                <div className="flex flex-col items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.09, 1], rotate: [0, 4, 0, -4, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-2 border-[#E8C97A] bg-gradient-to-br from-[#5C1020] to-[#32060F] text-[#F4D88A] shadow-lg"
                  >
                    <span className="font-serif-royal italic text-lg sm:text-xl font-semibold">
                      {t.hero.weds}
                    </span>
                  </motion.div>
                </div>

                {/* Groom Column */}
                <motion.div
                  style={{ x: groomX, rotate: groomRotate }}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.75, delay: 0.25 }}
                  className="flex flex-col items-center"
                >
                  <div className="relative w-40 h-48 sm:w-44 sm:h-52 rounded-t-[90px] rounded-b-2xl p-1.5 bg-gradient-to-b from-[#F4D88A] via-[#C89B3C] to-[#8C6219] shadow-[0_14px_30px_rgba(58,8,18,0.22)]">
                    <div className="w-full h-full rounded-t-[84px] rounded-b-xl overflow-hidden bg-[#4A0D18]">
                      <img
                        src={groomPhoto}
                        alt={t.hero.groomName}
                        style={{
                          objectPosition: '50% 78%',
                          transform: 'scale(1.3)',
                          transformOrigin: '30% 58%',
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <h2
                    className={`mt-2 gold-shimmer-text leading-[1.28] px-4 pt-1.5 pb-1 ${
                      lang === 'en'
                        ? 'font-script text-5xl sm:text-5xl'
                        : 'font-serif-royal text-3xl sm:text-4xl font-bold'
                    }`}
                  >
                    {t.hero.groomName}
                  </h2>
                  <p className="mt-1 font-serif-royal text-sm sm:text-base font-semibold text-[#4A1C24] bg-[#FFFDF8]/75 rounded-lg px-2.5 py-0.5">
                    {t.hero.groomParents}
                  </p>
                </motion.div>
              </div>

              <GoldDivider className="my-6" />

              {/* Featured Real Couple Photo Showcase */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.35 }}
                className="mx-auto max-w-lg"
              >
                <div className="relative rounded-3xl p-2 bg-gradient-to-br from-[#F4D88A] via-[#C89B3C] to-[#8C6219] shadow-[0_20px_48px_rgba(58,8,18,0.25)]">
                  <div className="overflow-hidden rounded-[20px] bg-[#3D0813]">
                    <div
                      onDoubleClick={handlePhotoDoubleTap}
                      className="relative overflow-hidden aspect-[4/3] bg-[#2D1418] select-none cursor-pointer"
                      title="Double-click to send love"
                    >
                      <motion.div style={{ scale: coupleZoom }} className="w-full h-full">
                        <img
                          src={couplePhoto}
                          alt="Pooja & Mayank together"
                          style={{
                            objectPosition: '50% 58%',
                            transform: 'scale(1.3)',
                            transformOrigin: '24% 50%',
                          }}
                          className="w-full h-full object-cover"
                        />
                      </motion.div>

                      {/* Instagram-style Center Golden Heart Pop on Double-Tap */}
                      <AnimatePresence>
                        {photoHeartKey > 0 && (
                          <motion.div
                            key={photoHeartKey}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{
                              scale: [0, 1.3, 0.92, 1.08, 0],
                              opacity: [0, 1, 1, 1, 0],
                            }}
                            transition={{ duration: 0.95, times: [0, 0.22, 0.4, 0.68, 1], ease: 'easeOut' }}
                            className="pointer-events-none absolute inset-0 flex items-center justify-center"
                          >
                            <GoldenHeartIcon
                              filled
                              className="w-24 h-24 drop-shadow-[0_8px_28px_rgba(244,216,138,0.85)]"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Dedicated High-Contrast Royal Nameplate Below Couple Photo + Interactive Like Heart */}
                    <div className="relative border-t-2 border-[#C89B3C] bg-gradient-to-r from-[#360711] via-[#5C1020] to-[#360711] px-4 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between gap-3">
                      <div className="text-left">
                        <p
                          className={`text-[#FFF3C4] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] ${
                            lang === 'en'
                              ? 'font-script text-3xl sm:text-4xl leading-[1.28] pt-1 pb-0.5 pr-2'
                              : 'font-serif-royal text-2xl sm:text-3xl font-bold leading-snug'
                          }`}
                        >
                          {t.hero.coupleCaptionTitle}
                        </p>
                        <p className="mt-1 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#F4D88A]">
                          {t.hero.coupleCaptionSub}
                        </p>
                      </div>

                      {/* Interactive Instagram-style Golden Heart Button */}
                      <div className="relative shrink-0">
                        {/* Bursting Golden Hearts Layer */}
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
                          {heartBursts.map((h) => (
                            <motion.div
                              key={h.id}
                              initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                              animate={{
                                x: h.x,
                                y: h.y,
                                scale: [0.3, h.scale * 1.15, h.scale * 0.85],
                                opacity: [1, 1, 0],
                                rotate: h.rotate,
                              }}
                              transition={{ duration: h.dur, delay: h.delay, ease: 'easeOut' }}
                              className="absolute"
                            >
                              <GoldenHeartIcon
                                filled
                                className="w-5 h-5 drop-shadow-[0_2px_8px_rgba(244,216,138,0.85)]"
                              />
                            </motion.div>
                          ))}
                        </div>

                        <motion.button
                          type="button"
                          onClick={handleHeartButtonClick}
                          aria-label="Send golden love to couple photo"
                          title="Tap as many times as you like to shower golden hearts!"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.82 }}
                          className={`relative z-10 cursor-pointer flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF3C4] ${
                            liked
                              ? 'border-[#FFF3C4] bg-[#C89B3C]/30 shadow-[0_0_20px_rgba(244,216,138,0.55)]'
                              : 'border-[#E8C97A]/60 bg-white/10 hover:bg-white/18'
                          }`}
                        >
                          <motion.span
                            key={heartPulseKey}
                            initial={heartPulseKey > 0 ? { scale: 0.72 } : false}
                            animate={heartPulseKey > 0 ? { scale: [0.72, 1.42, 0.92, 1.1, 1] } : { scale: 1 }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className="inline-flex items-center justify-center"
                          >
                            <GoldenHeartIcon filled={liked} className="w-6 h-6" />
                          </motion.span>
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Date & City Pills */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-medium text-[#5C1020]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF8] border border-[#C89B3C]/65 px-4 py-1.5 shadow-xs">
                  <CalendarHeart className="w-4 h-4 text-[#9E7322]" aria-hidden="true" />
                  <span>{t.hero.datesBadge}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF8] border border-[#C89B3C]/65 px-4 py-1.5 shadow-xs">
                  <MapPin className="w-4 h-4 text-[#9E7322]" aria-hidden="true" />
                  <span>{t.hero.cityBadge}</span>
                </span>
              </div>

              {/* LIVE 1-Second Ticking Countdown */}
              <div className="mt-6">
                <div className="inline-flex items-center gap-2 mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A162A]">
                  <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                  <span>
                    {countdown.isPast ? t.hero.countdownStarted : t.hero.countdownLive}
                  </span>
                </div>

                {!countdown.isPast && (
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                    <LiveCountdownUnit value={countdown.days} label={t.hero.days} pad={0} />
                    <span className="font-serif-royal text-xl font-bold text-[#9E7322]" aria-hidden="true">:</span>
                    <LiveCountdownUnit value={countdown.hours} label={t.hero.hours} />
                    <span className="font-serif-royal text-xl font-bold text-[#9E7322]" aria-hidden="true">:</span>
                    <LiveCountdownUnit value={countdown.minutes} label={t.hero.mins} />
                    <span className="font-serif-royal text-xl font-bold text-[#9E7322]" aria-hidden="true">:</span>
                    <LiveCountdownUnit value={countdown.seconds} label={t.hero.secs} />
                  </div>
                )}
              </div>

              {/* Subtle, Tasteful Blessings Callout + Scroll Prompt CTA */}
              <div className="mt-8 relative z-30 flex flex-col items-center gap-4">
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => scrollToSection('blessings', 14)}
                    className="cursor-pointer touch-manipulation inline-flex items-center gap-2 rounded-full border border-[#C89B3C]/75 bg-[#FFFDF8]/95 px-5 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[#5C1020] shadow-[0_4px_16px_rgba(200,155,60,0.18)] hover:border-[#7A162A] hover:bg-[#5C1020] hover:text-[#FAF4E8] active:scale-[0.98] transition-all group"
                  >
                    <HeartHandshake
                      className="w-4 h-4 text-[#9E7322] group-hover:text-[#F4D88A] transition-colors"
                      aria-hidden="true"
                    />
                    <span>{t.hero.shareBlessingsBtn}</span>
                  </button>
                  <p className="mt-1.5 font-serif-royal italic text-xs sm:text-sm text-[#5C3A3F]">
                    {t.hero.shareBlessingsHint}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToSection('day-1', 64)}
                  className="cursor-pointer touch-manipulation inline-flex flex-col items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A162A] hover:text-[#4A0D18] transition-colors"
                >
                  <span>{t.hero.scrollPrompt}</span>
                  <motion.span
                    animate={{ y: [0, 6, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ChevronDown className="w-5 h-5 text-[#9E7322]" aria-hidden="true" />
                  </motion.span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
