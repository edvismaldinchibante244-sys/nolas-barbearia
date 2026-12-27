import { SITE_URL } from '../lib/site';
import type { Horario } from '../lib/format';

const DIA: Record<string, string> = { seg: 'Monday', ter: 'Tuesday', qua: 'Wednesday', qui: 'Thursday', sex: 'Friday', sab: 'Saturday', dom: 'Sunday' };

/** A ficha da casa para o Google e o Bing (schema.org). Só leva o que está preenchido nas configurações. */
export function FichaNegocio({ cfg, horario, redes }: { cfg: any; horario: Horario | null; redes: string[] }) {
  if (!cfg?.name) return null;
  const ficha = {
    '@context': 'https://schema.org', '@type': 'HairSalon', '@id': `${SITE_URL}/#casa`,
    name: cfg.name, alternateName: ['BSN Nolas', 'bsn-nolas'], url: `${SITE_URL}/`,
    image: `${SITE_URL}/opengraph-image.jpg`, logo: `${SITE_URL}/icon.png`,
    telephone: cfg.phone?.replace(/\s/g, '') || undefined,
    address: { '@type': 'PostalAddress', streetAddress: cfg.address || undefined, addressLocality: cfg.city || undefined, addressCountry: 'MZ' },
    openingHoursSpecification: horario ? Object.entries(horario).filter(([d, h]) => DIA[d] && h.open).map(([d, h]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DIA[d], opens: h.from, closes: h.to })) : undefined,
    sameAs: redes.length ? redes : undefined,
  };
  // o nome que deve aparecer por cima do resultado, em vez de «Vercel»
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: 'BSN Nolas', alternateName: [cfg.name, 'bsn-nolas'], url: `${SITE_URL}/` };
  // o «<» vai escapado para um texto das configurações nunca poder fechar a etiqueta
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([site, ficha]).replace(/</g, '\\u003c') }} />;
}
