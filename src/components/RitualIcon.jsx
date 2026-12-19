import React from 'react';
import {
  HeartHandshake,
  Sparkles,
  Utensils,
} from 'lucide-react';

export default function RitualIcon({ type, className = 'w-5 h-5' }) {
  switch (type) {
    case 'dinner':
      return <Utensils className={className} aria-hidden="true" />;
    case 'hastmelap':
      return <HeartHandshake className={className} aria-hidden="true" />;
    default:
      return <Sparkles className={className} aria-hidden="true" />;
  }
}
