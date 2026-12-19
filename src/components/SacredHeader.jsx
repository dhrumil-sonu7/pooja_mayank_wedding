import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import ganeshaIdolImg from '../../assets/icons/ganesha-idol.jpg';
import sathiyaIcon from '../../assets/icons/sathiya.svg';
import shreenathjiIdolImg from '../../assets/icons/shreenathji-idol.jpg';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

const BLESSING_PARTICLES = [
  { bx: '-14px', delay: '0s', dur: '2.2s', color: '#F59E0B' },
  { bx: '0px', delay: '0.55s', dur: '2.5s', color: '#FBBF24' },
  { bx: '14px', delay: '1.1s', dur: '2.1s', color: '#E11D48' },
  { bx: '-8px', delay: '1.65s', dur: '2.4s', color: '#FDE047' },
  { bx: '10px', delay: '0.3s', dur: '2.6s', color: '#FB923C' },
];

function BlessingShower({ children, label }) {
  return (
    <div className="relative inline-flex items-center justify-center">
      <motion.span
        aria-hidden="true"
        animate={{ scale: [0.96, 1.12, 0.96], opacity: [0.45, 0.85, 0.45] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(232,201,122,0.72)_0%,transparent_72%)]"
      />

      <div
        className="pointer-events-none absolute -top-2 inset-x-0 flex justify-center overflow-visible"
        aria-hidden="true"
      >
        {BLESSING_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="blessing-mote absolute w-1.5 h-1.5 rounded-full shadow-[0_0_6px_rgba(251,191,36,0.9)]"
            style={{
              backgroundColor: p.color,
              '--bx': p.bx,
              '--delay': p.delay,
              '--dur': p.dur,
            }}
          />
        ))}
      </div>

      <div
        className="relative z-10 w-11 h-11 sm:w-14 sm:h-14 rounded-full p-0.5 bg-gradient-to-br from-[#F4D88A] via-[#C89B3C] to-[#8C6219] shadow-[0_4px_14px_rgba(92,16,32,0.28)]"
        title={label}
      >
        {children}
      </div>
    </div>
  );
}

export default function SacredHeader() {
  const { t } = useLanguage();
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  return (
    <header
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}
      className="sticky top-0 z-30 w-full border-b border-[#C89B3C]/50 bg-[#FAF2E2]/94 backdrop-blur-md shadow-[0_6px_26px_rgba(58,8,18,0.1)]"
    >
      <div className="mx-auto max-w-5xl px-1.5 sm:px-6 pt-2 pb-1.5 sm:pt-2.5 sm:pb-2">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-3">
          {/* Left: Authentic Ganesha Idol Showering Blessings */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="min-w-0 flex flex-col items-center text-center"
          >
            <BlessingShower label="Lord Ganesha Blessing">
              <img
                src={ganeshaIdolImg}
                alt="Lord Ganesha Idol"
                className="w-full h-full rounded-full object-cover"
              />
            </BlessingShower>
            <span className="mt-1 whitespace-nowrap font-serif-royal text-[clamp(8px,2.35vw,13.5px)] sm:text-sm font-semibold tracking-normal sm:tracking-wide text-[#4A0D18] leading-tight">
              {t.header.ganesha}
            </span>
          </motion.div>

          {/* Center: Continuously Animated Sacred Sathiya + Compact Language Switcher */}
          <motion.div
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="relative flex flex-col items-center justify-center text-center shrink-0"
          >
            <div className="relative flex items-center justify-center w-9 h-9 sm:w-13 sm:h-13">
              <motion.span
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-[#C89B3C]/75"
              />
              <motion.span
                aria-hidden="true"
                animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.35, 0.75, 0.35] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(232,201,122,0.55)_0%,transparent_72%)]"
              />
              <motion.img
                src={sathiyaIcon}
                alt="Sacred Sathiya"
                animate={{ rotate: [0, 8, 0, -8, 0], scale: [1, 1.07, 1] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 w-7 h-7 sm:w-11 sm:h-11 object-contain drop-shadow-sm"
              />
            </div>
            <span className="sr-only">Sacred Sathiya</span>
          </motion.div>

          {/* Right: Authentic Shreenathji Idol Showering Blessings */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15 }}
            className="min-w-0 flex flex-col items-center text-center"
          >
            <BlessingShower label="Shreenathji Blessing">
              <div className="w-full h-full rounded-full bg-white overflow-hidden flex items-center justify-center">
                <img
                  src={shreenathjiIdolImg}
                  alt="Shreenathji Idol"
                  style={{ transform: 'translateX(7.5%) scale(1.09)' }}
                  className="w-full h-full object-contain object-center"
                />
              </div>
            </BlessingShower>
            <span className="mt-1 whitespace-nowrap font-serif-royal text-[clamp(8px,2.35vw,13.5px)] sm:text-sm font-semibold tracking-normal sm:tracking-wide text-[#4A0D18] leading-tight">
              {t.header.shreenathji}
            </span>
          </motion.div>
        </div>

        {/* Always-Accessible Language Switcher Inside Website */}
        <div className="mt-1.5 flex justify-center">
          <LanguageSwitcher variant="light" layoutKey="langPillHeader" />
        </div>
      </div>

      {/* Live Scroll Progress Gold Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothScaleX, transformOrigin: '0% 50%' }}
        className="h-[3px] w-full bg-gradient-to-r from-[#7A162A] via-[#F4D88A] to-[#C89B3C]"
      />
    </header>
  );
}
