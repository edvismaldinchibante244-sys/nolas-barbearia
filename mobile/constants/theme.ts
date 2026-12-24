import { Platform } from 'react-native';

export const C = {
  ink: '#0B0B0D',
  panel: '#141418',
  card: '#1B1B21',
  cardHi: '#22222A',
  line: '#26262E',
  gold: '#D4AF37',
  goldHi: '#F6DF9B',
  goldLo: '#8A6D1A',
  cream: '#F4F1EA',
  muted: '#8A8A93',
  ok: '#3FBF7F',
  warn: '#E0A04A',
  bad: '#E06A5A',
  blue: '#5B9BE0',
};

export const GOLD_GRAD = ['#F6DF9B', '#D4AF37', '#A67C1A'] as const;

// serifa do sistema para dar o ar "premium" sem ficheiros de fonte
export const DISPLAY = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });

export const R = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 };
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

// --- compatibilidade com componentes antigos ---
export const Colors = {
  ink: C.ink, panel: C.panel, card: C.card, gold: C.gold, goldSoft: C.goldLo,
  line: C.line, text: C.cream, muted: C.muted,
};
export const BRAND = { name: 'BSN NOLAS', tagline: 'BARBEARIA & SALÃO' };
