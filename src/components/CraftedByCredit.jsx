import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const CREATOR_WHATSAPP_NUMBER = '917043611905';

/**
 * Subtle, stationery-styled colophon credit linking directly to Dhrumil Somani on WhatsApp.
 */
export default function CraftedByCredit({ variant = 'light', className = '' }) {
  const { t } = useLanguage();
  const crafted = t.crafted;
  const whatsappUrl = `https://wa.me/${CREATOR_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    crafted.whatsappText,
  )}`;
  const isDark = variant === 'dark';

  return (
    <div className={`relative z-20 flex items-center justify-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className={`h-px w-6 sm:w-10 bg-gradient-to-r from-transparent ${
          isDark ? 'to-[#E8C97A]/40' : 'to-[#C89B3C]/55'
        }`}
      />
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${crafted.prefix} ${crafted.name} — WhatsApp`}
        className={`group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 transition-all duration-300 focus:outline-none focus-visible:ring-2 ${
          isDark
            ? 'border-[#E8C97A]/25 bg-[#1F0308]/45 hover:border-[#E8C97A]/55 hover:bg-[#3A0812]/70 focus-visible:ring-[#E8C97A]'
            : 'border-[#C89B3C]/45 bg-[#FAF2E2]/85 shadow-[0_4px_16px_rgba(92,16,32,0.08)] hover:border-[#9E7322]/75 hover:bg-[#FFFDF8] focus-visible:ring-[#C89B3C]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`text-[9px] leading-none transition-transform duration-300 group-hover:scale-110 ${
            isDark ? 'text-[#E8C97A]/80' : 'text-[#C89B3C]'
          }`}
        >
          ✦
        </span>
        <span
          className={`font-serif-royal italic text-[11.5px] sm:text-xs tracking-[0.04em] ${
            isDark ? 'text-[#FAF4E8]/72' : 'text-[#694348]'
          }`}
        >
          {crafted.prefix}
        </span>
        <span
          className={`font-serif-royal font-semibold text-xs sm:text-[13px] tracking-[0.04em] border-b transition-colors duration-300 ${
            isDark
              ? 'text-[#F4D88A] border-[#E8C97A]/45 group-hover:text-[#FFF3CA] group-hover:border-[#F4D88A]'
              : 'text-[#7A162A] border-[#C89B3C]/65 group-hover:text-[#5C1020] group-hover:border-[#7A162A]'
          }`}
        >
          {crafted.name}
        </span>
      </a>
      <span
        aria-hidden="true"
        className={`h-px w-6 sm:w-10 bg-gradient-to-l from-transparent ${
          isDark ? 'to-[#E8C97A]/40' : 'to-[#C89B3C]/55'
        }`}
      />
    </div>
  );
}
