import Link from 'next/link';
import { BT_RECADO, Espelho, Recado } from '../../components/recado';

export const metadata = { title: 'Conta apagada | BSN Nolas', robots: { index: false } };

export default function ContaApagada() {
  return (
    <Recado marca={<Espelho />} titulo="A sua conta foi apagada" texto="Os seus dados já não estão connosco. Obrigado pelo tempo que passou na nossa cadeira. Se quiser voltar, a porta está aberta.">
      <Link href="/" className={`btn-gold ${BT_RECADO}`}>Ir para o início</Link>
    </Recado>
  );
}
