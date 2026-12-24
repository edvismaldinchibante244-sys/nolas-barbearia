import Link from 'next/link';
import { BT_RECADO, Espelho, Recado } from '../components/recado';
import { Arrow } from '../components/icons';

export const metadata = { title: 'Página não encontrada | BSN Nolas' };

export default function NaoEncontrada() {
  const n = 'fig text-[clamp(9rem,29vw,20.5rem)] font-bold leading-[.8] tracking-tighter text-gold';
  return (
    <Recado titulo="Esta página não existe" texto="O endereço pode ter mudado ou ter uma letra trocada. A casa continua no mesmo sítio."
      marca={<p className="flex items-center justify-center gap-2 sm:gap-5"><span className="sr-only">Erro 404</span><span aria-hidden className={n}>4</span><Espelho /><span aria-hidden className={n}>4</span></p>}>
      <Link href="/" className={`btn-gold ${BT_RECADO}`}>Ir para o início<Arrow size={13} /></Link>
      <Link href="/cliente/marcar" className={`btn-ghost ${BT_RECADO}`}>Marcar atendimento</Link>
    </Recado>
  );
}
