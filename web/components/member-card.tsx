import { Guilhoche } from './guilhoche';
import { Logo } from './logo';

/** Cartão de membro: o trabalho de linha lembra o das notas e dos relógios. Só mostra dados da conta. */
export function MemberCard({ name, points, vip, since, loading }: { name?: string; points: number; vip?: boolean; since?: string; loading?: boolean }) {
  return (
    <div className="cartao group relative isolate flex aspect-[1.586] w-full max-w-[460px] flex-col justify-between overflow-hidden rounded-[20px] border border-gold/35 p-6 sm:p-8">
      <Guilhoche className="-z-10" />
      <div className="flex items-start justify-between gap-4"><Logo size="sm" claro />{vip && <span className="rounded-full border border-gold/60 bg-ink/60 px-3 py-1 text-xs font-semibold text-goldHi">VIP</span>}</div>
      <div>
        <p className="flex items-baseline gap-2.5"><span className="fig text-[3.4rem] font-semibold leading-none tracking-tight text-goldHi sm:text-[4rem]">{loading ? '—' : points.toLocaleString('pt-PT')}</span><span className="text-sm text-cream/75">pontos</span></p>
        <div className="mt-5 flex items-end justify-between gap-4 text-sm"><span className="truncate font-medium">{name || ' '}</span>{since && <span className="fig shrink-0 text-xs text-cream/85">Cliente desde {new Date(since).getFullYear()}</span>}</div>
      </div>
    </div>
  );
}
