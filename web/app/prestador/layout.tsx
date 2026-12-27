import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Acesso reservado', description: '', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default ({ children }: { children: React.ReactNode }) => children;
