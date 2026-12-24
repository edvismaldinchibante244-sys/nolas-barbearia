'use client';
import { useState } from 'react';
import { contactoDe, msgConvite } from '../lib/mensagens';
import { useData } from '../lib/use-data';
import { Partilhar } from './partilhar';
import { iniciais } from '../lib/format';
import { linkMarcar } from '../lib/vagas';
import { Guilhoche } from './guilhoche';
import { Photo } from './photo';
import { Whatsapp } from './icons';

/** Cartão de convite do barbeiro, com o retrato e o nome dele. */
export function Convite({ barber, onAviso }: { barber: any; onAviso: (t: string, tom?: 'ok' | 'bad') => void }) {
  const nome = barber.user?.name || '';
  const casa = useData<any>('/settings'); const [aberto, setAberto] = useState(false); const tel = contactoDe(casa.data); const especialidade = barber.specialty || barber.title;
  const texto = () => msgConvite(nome || 'O seu barbeiro', especialidade, casa.data, linkMarcar({ barbeiro: barber.id }));
  const copiar = async () => { try { await navigator.clipboard.writeText(texto()); onAviso('Convite copiado. Cole-o onde quiser.'); } catch { onAviso('Não foi possível copiar. Use o botão do WhatsApp.', 'bad'); } };
  return (<>
    <section aria-labelledby="convite" className="group relative isolate grid overflow-hidden rounded-[32px] bg-gold text-ink md:grid-cols-[minmax(0,1fr)_auto]">
      <Guilhoche className="-z-10 !text-ink" cx={1010} cy={300} rx={330} ry={130} n={60} viewBox="0 0 1200 520" opacity={0.28} />
      <div className="flex min-w-0 flex-col justify-center p-7 sm:p-10 xl:p-14">
        <p className="text-[15px] font-semibold">O seu primeiro cliente está a uma mensagem</p>
        <h2 id="convite" className="display mt-5 text-balance text-[clamp(2.4rem,4.3vw,5rem)] font-medium leading-[.98]">Convide quem já corta consigo</h2>
        <p className="mt-6 max-w-lg text-[17px] leading-relaxed">Envie o convite. Assim que alguém marcar consigo, a ficha dessa pessoa abre-se aqui sozinha.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <button type="button" onClick={() => setAberto(true)} className="inline-flex min-h-[56px] items-center whitespace-nowrap gap-3 rounded-2xl bg-ink px-7 font-semibold text-goldHi transition-colors hover:bg-cardHi focus-visible:outline-ink max-sm:w-full max-sm:justify-center"><Whatsapp size={18} />Convidar no WhatsApp</button>
          <button type="button" onClick={copiar} className="inline-flex min-h-[56px] items-center whitespace-nowrap justify-center rounded-2xl border-2 border-ink px-7 font-semibold transition-colors hover:bg-ink hover:text-goldHi focus-visible:outline-ink max-sm:w-full">Copiar convite</button>
        </div>
      </div>
      <figure className="flex flex-col items-center justify-end px-7 max-md:pb-8 md:pl-0 md:pr-10 md:pt-10 xl:px-16 xl:pt-12">
        <span className="arco relative block aspect-[4/5] w-[210px] overflow-hidden border-[3px] border-ink bg-ink md:w-[190px] xl:w-[290px]"><Photo src={barber.user?.avatarUrl} alt={`Retrato de ${nome}`} className="absolute inset-0 h-full w-full object-cover" fallback={<Guilhoche cx={100} cy={122} rx={86} ry={46} n={36} viewBox="0 0 200 250" opacity={0.6} texto={iniciais(nome)} />} /></span>
        <figcaption className="pb-2 pt-5 text-center md:pb-9"><span className="display block text-[1.7rem] font-semibold leading-tight">{nome}</span><span className="mt-1 block text-sm font-medium">{barber.specialty || barber.title}</span></figcaption>
      </figure>
    </section>
      {aberto && !casa.loading && <Partilhar titulo="Enviar convite" mensagem={texto()} ficheiro="convite-bsn-nolas" onClose={() => setAberto(false)}
        cartaz={{ titulo: 'Marque a sua hora comigo', texto: [nome, especialidade].filter(Boolean).join(', '), foto: barber.user?.avatarUrl, iniciais: iniciais(nome), rodape: tel ? ['Marcações', tel] : ['Marcações', 'BSN Nolas'] }} />}
  </>);
}
