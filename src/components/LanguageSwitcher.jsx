import React from 'react';
import { motion } from 'motion/react';
import { Languages } from 'lucide-react';
import { LANGUAGES } from '../data/translations';
import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher({ variant = 'light', layoutKey = 'langPill', className = '' }) {
  const { lang, setLang } = useLanguage();

  const isDarkSurface = variant === 'dark';

  return (
    <div
      role="group"
      aria-label="Choose invitation language"
      className={`inline-flex items-center gap-1 rounded-full border p-1 backdrop-blur-md shadow-sm ${
        isDarkSurface
          ? 'border-[#E8C97A]/55 bg-[#26040B]/78 text-[#FAF4E8]'
          : 'border-[#C89B3C]/65 bg-[#FFFDF8]/92 text-[#4A0D18]'
      } ${className}`}
    >
      <span
        className={`pl-2 pr-0.5 inline-flex items-center ${
          isDarkSurface ? 'text-[#F4D88A]' : 'text-[#9E7322]'
        }`}
        aria-hidden="true"
      >
        <Languages className="w-3.5 h-3.5" />
      </span>

      {LANGUAGES.map((item) => {
        const active = lang === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setLang(item.id)}
            aria-pressed={active}
            className={`relative cursor-pointer rounded-full px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C] ${
              active
                ? isDarkSurface
                  ? 'text-[#2B1116]'
                  : 'text-[#FAF4E8]'
                : isDarkSurface
                  ? 'text-[#FAF4E8]/85 hover:text-[#F4D88A]'
                  : 'text-[#5C1020] hover:bg-[#FAF2E2]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutKey}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className={`absolute inset-0 rounded-full ${
                  isDarkSurface
                    ? 'bg-gradient-to-r from-[#C89B3C] via-[#F4D88A] to-[#C89B3C]'
                    : 'bg-gradient-to-r from-[#5C1020] via-[#7A162A] to-[#5C1020]'
                }`}
              />
            )}
            <span className="relative z-10 whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
