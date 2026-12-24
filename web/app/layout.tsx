import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Sinal } from '../components/sinal';
import { ANTES_DE_PRONTA } from '../lib/sinal';
import { SITE_URL } from '../lib/site';

// Fontes alojadas no projeto: sem pedidos ao Google e sem saltos de texto ao carregar.
const display = localFont({
  src: [
    { path: './fonts/playfair-display-latin-wght-normal.woff2', style: 'normal', weight: '400 900' },
    { path: './fonts/playfair-display-latin-wght-italic.woff2', style: 'italic', weight: '400 900' },
  ],
  variable: '--font-display', display: 'swap', fallback: ['Georgia', 'serif'],
});
const sans = localFont({
  src: './fonts/manrope-latin-wght-normal.woff2', weight: '200 800',
  variable: '--font-sans', display: 'swap', fallback: ['system-ui', 'sans-serif'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'BSN Nolas',
  title: 'BSN Nolas Barbearia & Salão | Beira',
  description: 'Barbearia premium na Beira. Cortes modernos, barba premium e tratamento capilar. Marque o seu atendimento online.',
  openGraph: { title: 'BSN Nolas Barbearia & Salão', description: 'Estilo, Confiança e Elegância.', type: 'website', siteName: 'BSN Nolas', locale: 'pt_MZ' },
  // códigos que provam ao Google e ao Bing que o site é da casa; definem-se no Vercel
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined },
};
export const viewport: Viewport = { themeColor: '#080809' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // as extensões do navegador juntam atributos ao <html> e ao <body>; o React não precisa de avisar disso (só vale para estas duas etiquetas)
    <html lang="pt" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning><body suppressHydrationWarning><script dangerouslySetInnerHTML={{ __html: ANTES_DE_PRONTA }} />{children}<Sinal /></body></html>
  );
}
