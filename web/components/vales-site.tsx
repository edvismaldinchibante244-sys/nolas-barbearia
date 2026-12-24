import Link from 'next/link';
import { dataCurta, hojeISO, mt } from '../lib/format';
import { precosDe } from '../lib/mensagens';
import { linkMarcar } from '../lib/vagas';
import { Guilhoche } from './guilhoche';
import { Photo } from './photo';
import { Reveal } from './reveal';
import { Arrow, Clock, Crown } from './icons';

/** Um PNG costuma ser um logótipo ou um desenho: mostra-se inteiro, sem cortar. */
export const eDesenho = (url?: string | null) => /\.png$/i.test((url || '').split('?')[0]);
function prazo(ate?: string | null) {
  if (!ate) return null; const d = Math.round((Date.parse(ate.slice(0, 10)) - Date.parse(hojeISO())) / 864e5);
  return d <= 0 ? 'Acaba hoje' : d === 1 ? 'Acaba amanhã' : d <= 10 ? `Acaba em ${d} dias` : `Até ${dataCurta(ate)}`;
}

/** As promoções do site: vales de lado a lado, um de ouro e o seguinte de noite, com o preço já feito e o botão de marcar. */
export function ValesSite({ promos, servicos }: { promos: any[]; servicos: any[] }) {
  return (
    <ul className="space-y-6 lg:space-y-10">{promos.map((p, i) => {
      const ouro = i % 2 === 0; const precos = precosDe(p, servicos) as { nome: string; antes: number; agora: number }[]; const um = precos.length === 1 ? precos[0] : null; const fim = prazo(p.validUntil);
      const foto = p.imageUrl || (um && servicos.find((s) => s.name === um.nome)?.imageUrl); const desenho = eDesenho(foto);
      const vip = p.vipOnly; const suave = ouro ? 'text-ink/85' : 'text-cream/80';
      return (
        <li key={p.id}><Reveal>
          <article aria-labelledby={`vale-${p.id}`} className={`vale-site group relative isolate overflow-hidden ${ouro ? 'bg-gold text-ink' : 'bg-[linear-gradient(115deg,#1B1710,#100F0D_55%,#1D1810)]'}`}>
            <Guilhoche className={`-z-10 ${ouro ? '!text-ink' : ''}`} cx={250} cy={210} rx={330} ry={150} n={64} viewBox="0 0 1260 440" opacity={ouro ? 0.2 : 0.3} />
            <div className="grid items-center gap-x-12 gap-y-8 p-7 sm:grid-cols-[minmax(0,1fr)_260px] sm:p-11 lg:min-h-[480px] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,300px)_minmax(0,1fr)] lg:p-14 xl:gap-x-16">
              <p className="fig whitespace-nowrap font-bold leading-[.76] tracking-[-.075em]"><span className={`block text-[clamp(8rem,36vw,13rem)] lg:text-[clamp(9.4rem,14.6vw,14.4rem)] ${ouro ? '' : 'text-goldHi'}`}>{p.discountPct}<span className="ml-[.04em] text-[.46em] tracking-normal">%</span></span><span className="mt-6 block font-sans text-xl font-semibold leading-none tracking-normal sm:text-2xl lg:mt-9">de desconto</span></p>
              <span className={`arco relative mx-auto block aspect-[4/5] w-[min(60vw,240px)] sm:w-full overflow-hidden border-[3px] lg:w-full ${ouro ? 'border-ink bg-ink' : 'border-gold bg-ink'} ${foto ? '' : 'max-lg:hidden'}`}>
                <Photo src={foto} alt="" className={`absolute inset-0 h-full w-full transition-transform duration-1000 ease-expo group-hover:scale-105 ${desenho ? 'object-contain px-3 pb-3 pt-9' : 'object-cover object-[50%_25%]'}`} fallback={<Guilhoche cx={100} cy={125} rx={84} ry={40} n={36} viewBox="0 0 200 250" opacity={0.7} />} /></span>
              <div className="min-w-0 sm:max-lg:col-span-2">
                {(vip || fim) && <p className="mb-5 flex flex-wrap gap-2.5 text-[15px] font-semibold">{vip && <span className={`inline-flex min-h-[40px] items-center gap-2.5 rounded-full px-5 ${ouro ? 'bg-ink text-goldHi' : 'bg-gold text-ink'}`}><Crown size={14} />Clientes VIP</span>}{fim && <span className={`num inline-flex min-h-[40px] items-center gap-2.5 rounded-full border-2 px-5 ${ouro ? 'border-ink' : 'border-gold/60 text-goldHi'}`}><Clock size={13} />{fim}</span>}</p>}
                <h3 id={`vale-${p.id}`} className="display text-balance break-words text-[clamp(2.3rem,3.6vw,3.7rem)] font-medium leading-[1]">{p.title}</h3>
                {p.description && <p className={`mt-4 text-[17px] leading-relaxed ${suave}`}>{p.description}</p>}
                {um ? <div className={`mt-7 border-t-2 pt-6 ${ouro ? 'border-ink' : 'border-gold/50'}`}><p className={`text-[17px] font-medium ${suave}`}>{um.nome}</p><p className="fig mt-2 flex flex-wrap items-baseline gap-x-4"><span className={`text-[clamp(2.8rem,4.2vw,4rem)] font-bold leading-none tracking-tighter ${ouro ? '' : 'text-goldHi'}`}><span className="sr-only">Com desconto: </span>{mt(um.agora)}</span><s className={`text-xl font-medium ${suave}`}><span className="sr-only">Preço normal: </span>{mt(um.antes)}</s></p></div>
                  : precos.length > 0 && <ul className={`mt-7 border-t-2 ${ouro ? 'border-ink' : 'border-gold/50'}`}>{precos.slice(0, 3).map((x) => <li key={x.nome} className={`flex items-baseline justify-between gap-4 border-b py-3.5 ${ouro ? 'border-ink/25' : 'border-gold/20'}`}><span className="min-w-0 text-[17px] font-medium">{x.nome}</span><span className="num shrink-0"><s className={`mr-3 text-sm ${suave}`}>{mt(x.antes)}</s><strong className="text-lg font-bold">{mt(x.agora)}</strong></span></li>)}{precos.length > 3 && <li className={`pt-3 text-[15px] ${suave}`}>E em mais {precos.length - 3} {precos.length === 4 ? 'serviço' : 'serviços'}</li>}</ul>}
                <Link href={linkMarcar({ servico: p.services?.length === 1 ? p.services[0].id : undefined })} aria-label={`Marcar: ${p.title}`} className={`mt-8 inline-flex min-h-[66px] w-full items-center justify-center gap-4 whitespace-nowrap rounded-2xl px-6 sm:px-9 lg:gap-3 lg:px-6 lg:text-base xl:gap-4 xl:px-9 xl:text-[17px] text-[17px] font-bold transition-colors duration-300 sm:w-auto ${ouro ? 'bg-ink text-goldHi hover:bg-[#2A2417] focus-visible:!outline-ink' : 'bg-gold text-ink hover:bg-goldHi'}`}>{precos.length ? 'Marcar com desconto' : 'Marcar a sua hora'}<Arrow size={14} className="transition-transform duration-500 ease-expo group-hover:translate-x-1.5" /></Link>
              </div>
            </div>
          </article></Reveal></li>); })}</ul>
  );
}
