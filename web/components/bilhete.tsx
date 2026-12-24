import { tempo } from '../lib/agenda';
import { mt } from '../lib/format';
import { Guilhoche } from './guilhoche';
import { Logo } from './logo';

export type DadosBilhete = { servico?: string; barbeiro?: string; data?: string; hora?: string; duracao?: number; preco?: number; /** preço normal, quando há desconto */ cheio?: number; promo?: string };

/** O bilhete da marcação: vai-se preenchendo a cada escolha. */
export function Bilhete({ d, titulo = 'A sua marcação', grande = false }: { d: DadosBilhete; titulo?: string; grande?: boolean }) {
  const linha = (k: string, v?: string) => (
    <div className="min-w-0"><dt className="text-xs text-cream/60">{k}</dt><dd key={v} className={`mt-1 truncate text-[15px] font-medium ${v ? 'preenche' : 'text-cream/25'}`}>{v || 'por escolher'}</dd></div>
  );
  return (
    <div className={`bilhete group relative isolate w-full ${grande ? 'max-w-[520px]' : 'max-w-[400px]'}`}>
      <div className="bilhete-topo cartao relative overflow-hidden px-7 pb-8 pt-7 sm:px-9">
        <Guilhoche className="-z-10" cx={300} cy={90} rx={190} ry={74} n={46} viewBox="0 0 400 300" opacity={0.3} />
        <div className="flex items-center justify-between gap-4"><Logo size="sm" claro /><h2 className="text-right text-xs text-cream/70">{titulo}</h2></div>
        <p className="mt-12 text-xs text-cream/60">{d.data || 'Dia por escolher'}</p>
        <p key={d.hora} className={`fig mt-1 text-[5rem] font-semibold leading-none tracking-tighter sm:text-[5.8rem] ${d.hora ? 'preenche text-goldHi' : 'text-cream/15'}`}>{d.hora || '00:00'}</p>
      </div>
      <div className="bilhete-base cartao-base px-7 pb-8 pt-8 sm:px-9">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6">
          <div className="col-span-2">{linha('Serviço', d.servico)}</div>
          {linha('Barbeiro', d.barbeiro)}{linha('Duração', d.duracao ? tempo(d.duracao) : undefined)}
        </dl>
        <p className="mt-7 flex items-end justify-between gap-4 border-t border-gold/20 pt-5"><span className="text-sm text-cream/70">Total{d.promo && d.cheio !== undefined && d.preco !== undefined && d.preco < d.cheio && <span className="mt-1 block text-[13px] text-goldHi">{d.promo}, menos {mt(d.cheio - d.preco)}</span>}</span><span key={d.preco} className={`fig text-[1.9rem] font-semibold leading-none tracking-tight ${d.preco !== undefined ? 'preenche text-goldHi' : 'text-cream/20'}`}>{d.preco !== undefined ? mt(d.preco) : '0 MT'}</span></p>
      </div>
    </div>
  );
}
