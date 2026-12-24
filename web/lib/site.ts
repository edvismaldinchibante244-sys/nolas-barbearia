/** O endereço público do site. Com domínio próprio, basta definir NEXT_PUBLIC_SITE_URL no Vercel. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bsn-nolas.vercel.app').replace(/\/$/, '');
