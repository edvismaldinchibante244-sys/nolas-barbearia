import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';

// As áreas privadas não se bloqueiam aqui: levam «noindex» em next.config.js, e o motor de busca tem de as poder abrir para o ler.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE_URL}/sitemap.xml` };
}
