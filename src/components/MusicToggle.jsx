import React from 'react';
import { motion } from 'motion/react';
import { VolumeX } from 'lucide-react';
import mandalaGoldClean from '../../assets/images/mandala-gold-clean.png';

export default function MusicToggle({ playing, onToggle }) {
  return (
    <motion.button
      type="button"
      data-testid="shehnai-audio-toggle"
      onClick={onToggle}
      aria-label={playing ? 'Mute background music' : 'Play background music'}
      title={playing ? 'Mute music' : 'Play music'}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.9, duration: 0.6 }}
      className="cursor-pointer fixed bottom-4 right-4 z-[85] flex h-12 w-12 items-center justify-center rounded-full border border-[#C89B3C]/65 bg-[#3A0812]/90 text-[#F4D88A] shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all hover:scale-105 hover:border-[#F4D88A] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D88A]"
    >
      {playing ? (
        <img
          src={mandalaGoldClean}
          alt=""
          aria-hidden="true"
          className="h-9 w-9 opacity-95"
          style={{ animation: 'spin-slow 9s linear infinite' }}
        />
      ) : (
        <VolumeX className="h-5 w-5" aria-hidden="true" />
      )}
    </motion.button>
  );
}
