const dev = process.env.NODE_ENV !== 'production';
const api = (() => { try { return new URL(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api').origin; } catch { return 'http://localhost:3333'; } })();

// o que a página pode carregar e com quem pode falar. Mesmo que alguém consiga lá meter código, os dados não têm para onde sair.
const politica = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https: ${api}`,
  "font-src 'self' data:",
  `connect-src 'self' ${api}${dev ? ' ws: wss:' : ''}`,
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-src 'none'", "frame-ancestors 'none'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@royal-cut/types'],
  poweredByHeader: false,
  // em desenvolvimento, uma página já aberta fica pronta em vez de ser preparada outra vez
  onDemandEntries: { maxInactiveAge: 60 * 60 * 1000, pagesBufferLength: 40 },
  images: { remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }] },
  async headers() {
    // áreas com sessão: nunca aparecem no Google nem no Bing
    const privadas = ['dashboard', 'cliente', 'barbeiro', 'login', 'registar', 'recuperar-senha', 'trocar-senha', 'prestador'].map((p) => ({ source: `/${p}/:path*`, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }));
    return [...privadas, { source: '/:path*', headers: [
      { key: 'Content-Security-Policy', value: politica },
      { key: 'X-Frame-Options', value: 'DENY' }, // ninguém mete o site dentro de outro para enganar quem clica
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      ...(dev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }]),
    ] }];
  },
};
module.exports = nextConfig;
