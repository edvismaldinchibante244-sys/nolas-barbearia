import type { Config } from 'tailwindcss';

/* Tokens da BSN Nolas. O globals.css aponta para este ficheiro com @config; mude aqui e muda em todo o lado. */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#080809',      // fundo
        panel: '#0D0D0F',    // barra lateral, gavetas
        card: '#121214',     // superfícies
        cardHi: '#19191C',   // superfície realçada
        line: '#242428',     // linhas
        gold: '#D3AC5B',     // marca e ação
        goldHi: '#EBD5A0',   // ouro claro (texto realçado)
        goldLo: '#8C6D33',   // ouro escuro (gráficos)
        cream: '#F3EFE7',    // texto
        muted: '#98948C',    // texto secundário (contraste AA)
        ok: '#6FBF95',
        warn: '#DDA85A',
        bad: '#E07A6B',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        float: '0 24px 64px -16px rgba(0,0,0,.85)',
      },
      transitionTimingFunction: { expo: 'cubic-bezier(.16,1,.3,1)' },
    },
  },
  plugins: [],
};
export default config;
