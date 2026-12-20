import type { Metadata } from 'next';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'Royal Cut Barbershop — Beira | Barbearia Premium',
  description: 'Barbearia premium na Beira. Cortes modernos, barba premium e tratamento capilar. Marque o seu atendimento online.',
  openGraph: { title: 'Royal Cut Barbershop', description: 'Mais que um corte, um estilo de vida.', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt"><body>{children}<Analytics /></body></html>
  );
}
