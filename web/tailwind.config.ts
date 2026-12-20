import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0B0D',
        panel: '#141418',
        card: '#1B1B21',
        cardHi: '#22222A',
        line: '#26262E',
        gold: '#D4AF37',
        goldHi: '#F6DF9B',
        cream: '#F4F1EA',
        muted: '#8A8A93',
        ok: '#3FBF7F',
        warn: '#E0A04A',
        bad: '#E06A5A',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Playfair Display', 'serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 0 1px rgba(212,175,55,.25), 0 20px 60px -20px rgba(212,175,55,.25)',
        soft: '0 24px 70px -30px rgba(0,0,0,.8)',
      },
      backgroundImage: {
        'gold-grad': 'linear-gradient(135deg,#F6DF9B 0%,#D4AF37 45%,#A67C1A 100%)',
      },
    },
  },
  plugins: [],
};
export default config;
