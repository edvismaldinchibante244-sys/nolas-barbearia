import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';

/** Só as páginas que qualquer pessoa pode abrir. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/privacidade', '/termos'].map((p) => ({ url: `${SITE_URL}${p}` }));
}
