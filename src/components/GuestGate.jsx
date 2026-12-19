import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { KeyRound, Sparkles, AlertCircle } from 'lucide-react';
import ganeshaIdolImg from '../../assets/icons/ganesha-idol.jpg';
import mandalaGoldClean from '../../assets/images/mandala-gold-clean.png';
import { lookupGuest, normalizeCode } from '../data/guests';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';
import CraftedByCredit from './CraftedByCredit';
import { CornerOrnament, FloralToran, GoldDivider, MandalaSvg } from './MandalaDecor';

export default function GuestGate({ initialCode = '', initialError = '', onPrepareAudio, onUnlock }) {
  const { lang, t } = useLanguage();
  const [code, setCode] = useState(() => normalizeCode(initialCode));
  const [error, setError] = useState(initialError);
  const [shakeKey, setShakeKey] = useState(0);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const inputRef = useRef(null);
  const unlockingRef = useRef(false);
  const inputFocusedRef = useRef(false);
  const lastBlurTimeRef = useRef(0);
  const restViewportRef = useRef({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height:
      typeof window !== 'undefined'
        ? Math.max(window.innerHeight || 0, window.visualViewport?.height || 0)
        : 0,
  });
  const unlockCleanupRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const updateRestingHeight = () => {
      if (typeof window === 'undefined' || unlockingRef.current) return;
      const vw = window.innerWidth;
      const vh = window.visualViewport?.height || window.innerHeight;
      // Reset height baseline if orientation / width changes
      if (Math.abs(vw - restViewportRef.current.width) > 40) {
        restViewportRef.current = { width: vw, height: vh };
        return;
      }
      if (!inputFocusedRef.current) {
        restViewportRef.current.height = Math.max(restViewportRef.current.height, vh);
      }
    };

    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    window.addEventListener('resize', updateRestingHeight, { passive: true });
    vv?.addEventListener('resize', updateRestingHeight, { passive: true });

    return () => {
      window.removeEventListener('resize', updateRestingHeight);
      vv?.removeEventListener('resize', updateRestingHeight);
      if (unlockCleanupRef.current) unlockCleanupRef.current();
    };
  }, []);

  const handleInputChange = (e) => {
    const normalized = normalizeCode(e.target.value);
    setCode(normalized);
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (unlockingRef.current) return;
    const cleaned = normalizeCode(code);
    setCode(cleaned);

    if (!cleaned) {
      setError(t.gate.emptyError);
      setShakeKey((k) => k + 1);
      return;
    }

    const guest = lookupGuest(cleaned);
    if (!guest) {
      setError(t.gate.notFoundError);
      setShakeKey((k) => k + 1);
      return;
    }

    unlockingRef.current = true;
    setIsUnlocking(true);
    onPrepareAudio?.();

    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const getCurrentHeight = () => (vv ? vv.height : window.innerHeight);
    const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
    const isInputFocused =
      inputFocusedRef.current ||
      activeEl === inputRef.current ||
      (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA'));
    const recentlyFocused = Date.now() - lastBlurTimeRef.current < 550;
    const viewportShrunk =
      restViewportRef.current.height > 0 && getCurrentHeight() < restViewportRef.current.height - 70;
    const isMobileEnv =
      typeof window !== 'undefined' &&
      (window.innerWidth < 1024 || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0));

    // Dismiss the mobile keyboard right on the Guest Gate before opening any curtains
    if (inputRef.current && typeof inputRef.current.blur === 'function') {
      inputRef.current.blur();
    }
    if (activeEl && typeof activeEl.blur === 'function') {
      activeEl.blur();
    }

    const shouldWaitForKeyboard = viewportShrunk || ((isInputFocused || recentlyFocused) && isMobileEnv);

    if (!shouldWaitForKeyboard) {
      onUnlock(guest);
      return;
    }

    let finished = false;
    let settleTimer = 0;
    let fallbackTimer = 0;
    let rafId = 0;

    const cleanup = () => {
      window.removeEventListener('resize', onViewportChange);
      vv?.removeEventListener('resize', onViewportChange);
      clearTimeout(settleTimer);
      clearTimeout(fallbackTimer);
      cancelAnimationFrame(rafId);
    };

    const completeUnlock = () => {
      if (finished) return;
      finished = true;
      cleanup();
      unlockCleanupRef.current = null;
      window.scrollTo(0, 0);
      rafId = requestAnimationFrame(() => {
        onUnlock(guest);
      });
    };

    const onViewportChange = () => {
      if (finished) return;
      clearTimeout(settleTimer);
      const currentH = getCurrentHeight();
      const restored = currentH >= restViewportRef.current.height - 24;
      // Wait just long enough after final resize for the OS keyboard dismiss transition to finish
      settleTimer = setTimeout(completeUnlock, restored ? 110 : 230);
    };

    window.addEventListener('resize', onViewportChange, { passive: true });
    vv?.addEventListener('resize', onViewportChange, { passive: true });

    // Safety cap: if device uses an overlay/floating keyboard with no resize events, proceed once animation completes
    fallbackTimer = setTimeout(completeUnlock, viewportShrunk ? 620 : 420);

    unlockCleanupRef.current = cleanup;
  };

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-gradient-to-b from-[#26040B] via-[#4A0D18] to-[#23040A] flex flex-col items-center justify-center px-4 pt-8 pb-4 sm:py-5">
      {/* Top Festive Toran across screen */}
      <div className="pointer-events-none absolute top-0 inset-x-0 z-20 opacity-90">
        <FloralToran />
      </div>

      {/* Prominent Top Language Switcher (Default: English, Optional: Gujarati / Hindi) */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative z-20 mt-1 mb-3"
      >
        <LanguageSwitcher variant="dark" layoutKey="langPillGate" />
      </motion.div>

      {/* Invitation Gate Card + Card-Centered Glowing Mandala Layer */}
      <div className="relative z-10 w-full max-w-md flex items-center justify-center">
        {/* Background-Only Glowing Mandala & Diya Aura Layer (strictly centered on the card block) */}
        <div
          aria-hidden="true"
          style={{ contain: 'layout style' }}
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-visible"
        >
          {/* Warm Golden Radial Backlight Glow Behind Mandala */}
          <motion.div
            animate={{ opacity: [0.6, 0.95, 0.6], scale: [0.96, 1.05, 0.96] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ willChange: 'transform, opacity' }}
            className="absolute w-[620px] h-[620px] sm:w-[920px] sm:h-[920px] rounded-full bg-[radial-gradient(circle_at_center,rgba(244,216,138,0.34)_0%,rgba(200,155,60,0.16)_38%,transparent_68%)]"
          />

          {/* Outer Glowing Ornate Gold Mandala Halo */}
          <motion.div
            animate={{
              rotate: 360,
              opacity: [0.24, 0.44, 0.24],
              scale: [0.985, 1.02, 0.985],
            }}
            transition={{
              rotate: { duration: 110, repeat: Infinity, ease: 'linear' },
              opacity: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{
              willChange: 'transform, opacity',
              backfaceVisibility: 'hidden',
            }}
            className="absolute w-[560px] h-[560px] sm:w-[860px] sm:h-[860px]"
          >
            <img
              src={mandalaGoldClean}
              alt=""
              decoding="async"
              className="w-full h-full object-contain opacity-85 select-none"
            />
          </motion.div>

          {/* Secondary Counter-Rotating Glowing Mandala Filigree */}
          <motion.div
            animate={{
              rotate: -360,
              opacity: [0.24, 0.45, 0.24],
            }}
            transition={{
              rotate: { duration: 140, repeat: Infinity, ease: 'linear' },
              opacity: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{
              willChange: 'transform, opacity',
              backfaceVisibility: 'hidden',
            }}
            className="absolute w-[480px] h-[480px] sm:w-[720px] sm:h-[720px] text-[#F4D88A]"
          >
            <MandalaSvg className="w-full h-full" />
          </motion.div>
        </div>

        {/* Invitation Gate Card */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full"
        >
          <div className="relative rounded-[26px] bg-[#FAF3E4] px-5 py-5 sm:px-8 sm:py-6 text-center shadow-[0_32px_90px_rgba(0,0,0,0.65)] border border-[#C89B3C]/65 overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(200,155,60,0.14),transparent_55%)]" />
            <div className="pointer-events-none absolute inset-2 rounded-[20px] border border-[#C89B3C]/40" />

            <CornerOrnament className="pointer-events-none absolute top-3 left-3 w-7 h-7 text-[#C89B3C]" />
            <CornerOrnament className="pointer-events-none absolute top-3 right-3 w-7 h-7 text-[#C89B3C]" flipX />
            <CornerOrnament className="pointer-events-none absolute bottom-3 left-3 w-7 h-7 text-[#C89B3C]" flipY />
            <CornerOrnament className="pointer-events-none absolute bottom-3 right-3 w-7 h-7 text-[#C89B3C]" flipX flipY />

            <div className="relative z-10 flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="w-12 h-12 sm:w-13 sm:h-13 mb-1.5 rounded-full bg-[#FFFDF8] border border-[#C89B3C]/70 p-1 shadow-sm flex items-center justify-center overflow-hidden"
              >
                <img
                  src={ganeshaIdolImg}
                  alt="Lord Ganesha Idol"
                  className="w-full h-full object-contain mix-blend-multiply"
                />
              </motion.div>
            <p className="font-serif-royal text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#7A162A] font-semibold">
              {t.gate.mantra}
            </p>

            <GoldDivider className="my-2.5" />

            <p className="font-serif-royal italic text-xs sm:text-sm text-[#6B474B]">
              {t.gate.invitedPrefix}
            </p>
            <h1
              aria-label={t.gate.coupleNames}
              className="mt-1 flex flex-col items-center justify-center px-2"
            >
              <span
                className={`gold-shimmer-text inline-block px-4 pt-2 pb-1 -mt-1.5 leading-[1.28] ${lang === 'en'
                    ? 'font-script text-[2.45rem] sm:text-[2.95rem]'
                    : 'font-serif-royal text-2xl sm:text-3xl font-bold tracking-wide'
                  }`}
              >
                {t.gate.brideShort}
              </span>
              <span
                aria-hidden="true"
                className="-my-0.5 inline-flex items-center justify-center gap-2 text-[#9E7322]"
              >
                <span className="h-px w-5 bg-gradient-to-r from-transparent to-[#C89B3C]/75" />
                <span
                  className={
                    lang === 'en'
                      ? 'font-serif-royal italic text-base sm:text-lg leading-none'
                      : 'font-serif-royal text-xs sm:text-sm font-semibold leading-none'
                  }
                >
                  {t.gate.joiner}
                </span>
                <span className="h-px w-5 bg-gradient-to-l from-transparent to-[#C89B3C]/75" />
              </span>
              <span
                className={`gold-shimmer-text inline-block px-4 pt-2 pb-1 -mt-1 leading-[1.28] ${lang === 'en'
                    ? 'font-script text-[2.45rem] sm:text-[2.95rem]'
                    : 'font-serif-royal text-2xl sm:text-3xl font-bold tracking-wide'
                  }`}
              >
                {t.gate.groomShort}
              </span>
            </h1>
            <p className="mt-1.5 text-[11px] sm:text-xs font-medium tracking-[0.14em] uppercase text-[#9E7322]">
              {t.gate.datePlace}
            </p>

            <form onSubmit={handleSubmit} className="w-full mt-4 space-y-3" noValidate>
              <div className="text-left">
                <label
                  htmlFor="invite-code-input"
                  className="block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#5C1020] mb-1.5 text-center"
                >
                  {t.gate.inputLabel}
                </label>

                <motion.div
                  key={shakeKey}
                  animate={shakeKey > 0 ? { x: [0, -8, 8, -5, 5, 0] } : {}}
                  transition={{ duration: 0.35 }}
                  className="relative"
                >
                  <KeyRound
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9E7322]"
                    aria-hidden="true"
                  />
                  <input
                    ref={inputRef}
                    id="invite-code-input"
                    name="inviteCode"
                    type="text"
                    inputMode="text"
                    enterKeyHint="go"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    autoComplete="off"
                    readOnly={isUnlocking}
                    style={{ textTransform: 'none' }}
                    value={code}
                    onFocus={() => {
                      inputFocusedRef.current = true;
                    }}
                    onBlur={() => {
                      inputFocusedRef.current = false;
                      lastBlurTimeRef.current = Date.now();
                    }}
                    onChange={handleInputChange}
                    placeholder={t.gate.placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'invite-code-error' : 'invite-code-hint'}
                    className="w-full rounded-xl border border-[#C89B3C]/70 bg-[#FFFDF8] pl-10 pr-4 py-2.5 sm:py-3 text-base font-medium text-[#2D1418] placeholder:text-[#9E7E7A] focus:outline-none focus:ring-2 focus:ring-[#C89B3C] focus:border-[#7A162A] transition-shadow shadow-inner"
                  />
                </motion.div>

                <p id="invite-code-hint" className="mt-1.5 text-[11px] text-[#6B474B] text-center">
                  {t.gate.hint}
                </p>

                {error && (
                  <motion.div
                    id="invite-code-error"
                    role="alert"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 flex items-start gap-2 rounded-lg border border-[#7A162A]/30 bg-[#7A162A]/8 px-3 py-1.5 text-left text-xs text-[#7A162A]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </div>

              <motion.button
                type="submit"
                disabled={isUnlocking}
                aria-busy={isUnlocking}
                whileHover={isUnlocking ? undefined : { y: -2, boxShadow: '0 14px 30px rgba(92,16,32,0.42)' }}
                whileTap={isUnlocking ? undefined : { scale: 0.98 }}
                className={`w-full cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5C1020] via-[#7A162A] to-[#5C1020] px-5 py-3 text-sm sm:text-[15px] font-semibold tracking-[0.04em] text-[#FAF4E8] shadow-[0_10px_24px_rgba(92,16,32,0.35)] border border-[#E8C97A]/60 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF4E8] transition-all ${
                  isUnlocking ? 'opacity-90 pointer-events-none' : ''
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0 text-[#E8C97A]" aria-hidden="true" />
                <span>{t.gate.unlockBtn}</span>
              </motion.button>
            </form>
          </div>
        </div>
      </motion.div>
      </div>

      <CraftedByCredit variant="dark" className="mt-4 sm:mt-5" />
    </div>
  );
}
