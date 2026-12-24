'use client';
import { useState } from 'react';
import { api } from '../../../lib/api';
import { useData } from '../../../lib/use-data';
import { useQueryOnce } from '../../../lib/use-query';
import { mesmoDia } from '../../../lib/agenda';
import { erroApi, iniciais, inteiro, mt } from '../../../lib/format';
import { BotaoFoto } from '../../../components/botao-foto';
import { DashShell } from '../../../components/dash-shell';
import { useAgendaEquipa } from '../../../components/day-board';
import { Guilhoche } from '../../../components/guilhoche';
import { SenhaInicial, type Acesso } from '../../../components/senha-inicial';
import { Photo } from '../../../components/photo';
import { Field, FotoZona, Grupo, PhoneField, Switch, Toggle, ValorField } from '../../../components/form';
import { Busy, DataState, Drawer, Empty, Page, useConfirm, useToast } from '../../../components/ui';
import { Mail, Pencil, Percent, Phone, Plus, Scissors, Star, Trash, User as UserIc, UserTie, Whatsapp } from '../../../components/icons';

const vazio = { name: '', email: '', phone: '', specialty: '', commissionPct: '30', avatarUrl: '', active: true };

const VOLTAS = [34, 48, 26, 58];

/** O espelho do barbeiro, igual ao da página inicial. */
function Espelho({ nome, src, i = 0, className = '' }: { nome: string; src?: string | null; i?: number; className?: string }) {
  return (
    <span className={`arco cartao relative block aspect-[4/5] shrink-0 overflow-hidden border-2 border-gold/45 ${className}`}>
      <Photo src={src} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-expo group-hover:scale-105" fallback={<Guilhoche cx={100} cy={122} rx={86} ry={VOLTAS[i % 4]} n={36} viewBox="0 0 200 250" opacity={0.6} texto={iniciais(nome)} />} />
    </span>
  );
}

export default function Barbeiros() {
  const q = useData<any[]>('/barbers'); const com = useData<any[]>('/commissions'); const agenda = useAgendaEquipa(q.data);
  const [f, setF] = useState(vazio);
  const [code, setCode] = useState('+258');
  const [aberto, setAberto] = useState<null | 'novo' | string>(null);
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [acesso, setAcesso] = useState<Acesso | null>(null);
  const [toast, notify] = useToast();
  const [dialogo, ask] = useConfirm();
  const set = (k: string) => (v: any) => setF((s) => ({ ...s, [k]: v }));

  const novo = () => { setF(vazio); setCode('+258'); setMsg(''); setAberto('novo'); };
  useQueryOnce('novo', novo);
  function editar(b: any) {
    const phone: string = b.user?.phone || '';
    const m = phone.match(/^(\+258|\+351|\+27|\+55|\+244)(.*)$/);
    setCode(m ? m[1] : '+258');
    setF({ name: b.user?.name || '', email: b.user?.email || '', phone: m ? m[2] : phone, specialty: b.specialty || '', commissionPct: String(b.commissionPct ?? 30), avatarUrl: b.user?.avatarUrl || '', active: b.active !== false });
    setMsg(''); setAberto(b.id);
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name || !f.email || !f.phone) return setMsg('Preencha nome, email e telefone.');
    if (Number(f.commissionPct) > 100) return setMsg('A comissão não pode passar de 100%.');
    const body = { ...f, phone: `${code}${f.phone.replace(/\s/g, '')}` };
    setBusy(true); setMsg('');
    try {
      if (aberto === 'novo') { const { data } = await api.post('/barbers', body); setAcesso({ nome: f.name, email: f.email, phone: body.phone, senha: data.senhaInicial }); }
      else { await api.patch(`/barbers/${aberto}`, body); notify('Barbeiro atualizado.'); }
      setAberto(null); q.reload();
    } catch (e) { setMsg(erroApi(e, 'Não foi possível guardar. Confirme se o email ou o telefone já está registado.')); }
    finally { setBusy(false); }
  }

  async function mudarFoto(b: any, avatarUrl: string) {
    try { await api.patch(`/barbers/${b.id}`, { avatarUrl }); notify(`Foto de ${b.user?.name} publicada.`); q.reload(); } catch (e) { notify(erroApi(e, 'A foto não ficou guardada.'), 'bad'); }
  }
  async function alternar(b: any) {
    const ativo = b.active !== false;
    try { await api.patch(`/barbers/${b.id}`, { active: !ativo }); notify(ativo ? `${b.user?.name} deixou de receber marcações.` : `${b.user?.name} já pode receber marcações.`); q.reload(); } catch (e) { notify(erroApi(e, 'Não foi possível alterar o estado.'), 'bad'); }
  }

  async function apagar(b: any) {
    const nome = b.user?.name || 'este barbeiro';
    if (!(await ask({ title: 'Apagar barbeiro', text: `«${nome}» será apagado para sempre, com as marcações, comissões e avaliações dele. Para o esconder sem perder nada, desative-o.`, confirm: 'Apagar', danger: true }))) return;
    try { await api.delete(`/barbers/${b.id}`); notify(`${nome} foi apagado.`); q.reload(); } catch (e) { notify(erroApi(e, 'Não foi possível apagar o barbeiro.'), 'bad'); }
  }

  const equipa = q.data || []; const hoje = new Date();
  const doMes = (id: string) => (agenda.todas?.[id] || []).filter((b) => { const d = new Date(b.date); return b.status === 'DONE' && d.getMonth() === hoje.getMonth() && d.getFullYear() === hoje.getFullYear(); }).length;
  const deHoje = (id: string) => (agenda.todas?.[id] || []).filter((b) => b.status !== 'CANCELLED' && mesmoDia(b.date, hoje)).length;
  const porPagar = (id?: string) => (com.data || []).filter((c) => !c.paid && (!id || c.barberId === id)).reduce((s, c) => s + c.amountMt, 0);
  const totais: [string, string][] = [
    [String(equipa.filter((b) => b.active !== false).length), 'na equipa'],
    [agenda.todas ? String(equipa.reduce((s, b) => s + doMes(b.id), 0)) : '—', 'atendimentos este mês'],
    [com.data ? mt(porPagar()) : '—', 'comissões por pagar'],
  ];
  const pct = Math.min(100, inteiro(f.commissionPct));

  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Barbeiros</h1><p className="mt-4 text-cream/70">A equipa que o cliente escolhe ao marcar.</p></div>
          {!!equipa.length && <dl className="flex gap-7 sm:gap-12">{totais.map(([v, t]) => <div key={t} className="flex flex-col-reverse justify-end"><dt className="mt-1.5 text-[13px] leading-snug text-muted">{t}</dt><dd className="fig whitespace-nowrap text-[1.5rem] font-semibold leading-none tracking-tight sm:text-[2.1rem]">{v}</dd></div>)}</dl>}
        </header>

        <div className="mt-12">
          <DataState q={q} what="a equipa" empty={<Empty icon={UserTie} title="Ainda não há barbeiros" action={<button onClick={novo} className="btn-gold btn-sm">Adicionar o primeiro</button>}>Os clientes escolhem o barbeiro ao marcar.</Empty>}>
            <ul className="space-y-5">
              {equipa.map((b, i) => { const ativo = b.active !== false, nome = b.user?.name || 'Barbeiro', tel = (b.user?.phone || '').replace(/[^\d+]/g, ''), n = deHoje(b.id);
                const numeros: [string, React.ReactNode][] = [
                  ['de comissão', `${b.commissionPct}%`], ['por pagar', com.data ? mt(porPagar(b.id)) : '—'],
                  ['atendimentos este mês', agenda.todas ? doMes(b.id) : '—'],
                  [b.reviewsCount ? `de ${b.reviewsCount} ${b.reviewsCount === 1 ? 'avaliação' : 'avaliações'}` : 'sem avaliações', b.reviewsCount ? <span className="inline-flex items-center gap-2"><Star size={17} className="text-gold" />{(b.rating || 0).toFixed(1)}</span> : '—'],
                ];
                return (
                  <li key={b.id} className="enter group relative isolate grid gap-x-10 gap-y-7 overflow-hidden rounded-[32px] border border-gold/25 bg-card p-6 transition-colors duration-500 hover:border-gold/60 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-8 2xl:grid-cols-[230px_minmax(0,1fr)_400px] 2xl:gap-x-12" style={{ animationDelay: `${Math.min(i, 6) * 90}ms` }}>
                    <div className={`flex flex-col gap-4 transition-[filter,opacity] duration-700 max-sm:mx-auto max-sm:w-[210px] ${ativo ? '' : 'opacity-60 grayscale'}`}>
                      <Espelho nome={nome} src={b.user?.avatarUrl} i={i} className="w-full" />
                      <div className="flex justify-center"><BotaoFoto nome={nome} tem={!!b.user?.avatarUrl} onFoto={(url) => mudarFoto(b, url)} onErro={(m) => notify(m, 'bad')} /></div>
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="flex items-center gap-3 text-[13px] font-medium"><Switch on={ativo} onClick={() => alternar(b)} label={`${nome} recebe marcações`} />{ativo ? 'Recebe marcações' : 'Fora da equipa'}</span>
                      <h2 className="display mt-5 text-balance break-words text-[clamp(2.3rem,4.6vw,4.2rem)] font-medium leading-[.98]">{nome}</h2>
                      <p className="mt-3 text-lg text-goldHi">{b.specialty || b.title}</p>
                      <p className="mt-2 text-sm text-muted">{!agenda.todas ? '\u00a0' : n ? `${n} ${n === 1 ? 'marcação' : 'marcações'} hoje` : 'Sem marcações hoje'}</p>
                      <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-7">
                        <button type="button" onClick={() => editar(b)} aria-label={`Editar ${nome}`} className="btn-gold"><Pencil size={13} /> Editar</button>
                        {tel && <a href={`tel:${tel}`} aria-label={`Telefonar a ${nome}, ${b.user.phone}`} className="btn-ghost num"><Phone size={13} /> {b.user.phone}</a>}
                        {tel && <a href={`https://wa.me/${tel.replace('+', '')}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp de ${nome}`} title="WhatsApp" className="icon-btn !h-11 !w-11"><Whatsapp size={16} /></a>}
                        <button type="button" onClick={() => apagar(b)} aria-label={`Apagar ${nome}`} title="Apagar" className="icon-btn !h-11 !w-11 hover:!border-gold/60"><Trash size={15} /></button>
                      </div>
                      <p className="mt-4 flex min-w-0 items-center gap-2.5 text-[13px] text-muted"><Mail size={11} className="shrink-0 text-gold" /><span className="truncate">{b.user?.email}</span></p>
                    </div>
                    <dl className="cartao grid grid-cols-2 overflow-hidden rounded-[24px] border border-gold/25 sm:col-span-2 md:max-2xl:grid-cols-4 2xl:col-span-1">{numeros.map(([t, v], k) => (
                      <div key={t} className={`flex min-w-0 flex-col-reverse justify-center gap-2.5 border-gold/20 p-5 2xl:p-6 ${k % 2 ? '' : 'border-r'} ${k < 2 ? 'max-md:border-b 2xl:border-b' : ''} ${k === 1 ? 'md:max-2xl:border-r' : ''}`}><dt className="text-[13px] leading-snug text-cream/70">{t}</dt><dd className={`fig whitespace-nowrap font-semibold leading-none tracking-tight ${k ? 'text-[1.7rem]' : 'text-[2.6rem] text-goldHi'}`}>{v}</dd></div>))}</dl>
                  </li>); })}
              <li>
                <button type="button" onClick={novo} className="group relative isolate flex min-h-[200px] w-full flex-wrap items-center gap-x-10 gap-y-6 overflow-hidden rounded-[32px] bg-gold p-7 text-left text-ink transition-colors duration-500 hover:bg-goldHi sm:p-10">
                  <Guilhoche className="-z-10 !text-ink" cx={690} cy={60} rx={170} ry={70} n={46} viewBox="0 0 800 200" opacity={0.4} />
                  <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-ink text-goldHi transition-transform duration-700 ease-expo group-hover:rotate-90"><Plus size={24} /></span>
                  <span><span className="display block text-[clamp(2.2rem,4.6vw,4rem)] font-medium leading-none">Novo barbeiro</span><span className="mt-3 block max-w-md text-[15px] leading-relaxed">Crie o acesso dele. Os clientes podem logo escolhê-lo.</span></span>
                </button>
              </li>
            </ul>
          </DataState>
        </div>
      </Page>
      {aberto && (
        <Drawer title={aberto === 'novo' ? 'Novo barbeiro' : 'Editar barbeiro'} onClose={() => setAberto(null)} onSubmit={guardar} erro={msg}
          nota={f.active ? 'Pré-visualização' : 'Fora da equipa'}
          lado={<div className="group w-full max-w-[460px] text-center">
            <Espelho nome={f.name || 'Nome'} src={f.avatarUrl} className="mx-auto w-[min(380px,48vh,74vw)]" />
            <p className="display mt-7 break-words text-[clamp(2.4rem,4vw,4rem)] font-medium leading-none">{f.name.trim() || 'Nome do barbeiro'}</p><p className="mt-3 text-lg text-goldHi">{f.specialty || 'Barbeiro Profissional'}</p></div>}
          footer={<><button type="button" onClick={() => setAberto(null)} className="btn-ghost">Cancelar</button><button disabled={busy} className="btn-gold"><Busy on={busy}>{aberto === 'novo' ? 'Adicionar barbeiro' : 'Guardar alterações'}</Busy></button></>}>
          <Grupo titulo="Quem é">
            <FotoZona arco value={f.avatarUrl} onChange={set('avatarUrl')} texto="Um retrato do barbeiro. É a primeira coisa que o cliente vê." />
            <Field nobre label="Nome completo" value={f.name} onChange={set('name')} placeholder="Nome e apelido" />
            <Field icon={Scissors} label="Especialidade" value={f.specialty} onChange={set('specialty')} placeholder="Corte, barba e visagismo" />
          </Grupo>
          <Grupo titulo="Contacto e acesso" texto={aberto === 'novo' ? 'Entra com o email. No fim aparece a senha para lhe dar.' : undefined}>
            <PhoneField icon={Phone} label="Telefone" value={f.phone} onChange={set('phone')} code={code} onCode={setCode} />
            <Field icon={Mail} label="Email" type="email" value={f.email} onChange={aberto === 'novo' ? set('email') : undefined} placeholder="nome@bsnnolas.mz" hint={aberto === 'novo' ? 'É com este email que o barbeiro entra.' : 'O email de acesso não pode ser alterado aqui.'} />
          </Grupo>
          <Grupo titulo="Comissão" texto="A parte de cada atendimento que fica para o barbeiro.">
            <ValorField unidade="%" label="Comissão (%)" value={f.commissionPct} onChange={set('commissionPct')} hint={`Num serviço de 1 000 MT, recebe ${mt(pct * 10)}.`} />
            <div><input type="range" min={0} max={100} step={5} value={pct} onChange={(e) => set('commissionPct')(e.target.value)} aria-label="Ajustar a comissão" className="regua" style={{ '--p': `${pct}%` } as React.CSSProperties} />
              <dl className="mt-1 flex justify-between gap-6"><div><dd className="fig text-[2.2rem] font-semibold leading-none tracking-tight text-goldHi">{pct}%</dd><dt className="mt-1.5 text-sm text-cream/70">para o barbeiro</dt></div><div className="text-right"><dd className="fig text-[2.2rem] font-semibold leading-none tracking-tight">{100 - pct}%</dd><dt className="mt-1.5 text-sm text-cream/70">para a casa</dt></div></dl></div>
          </Grupo>
          <Grupo titulo="Na equipa"><Toggle on={f.active} onClick={() => set('active')(!f.active)} label="Ativo na equipa" hint="Aparece no site e recebe marcações" /></Grupo>
        </Drawer>
      )}
      {acesso && <SenhaInicial acesso={acesso} onClose={() => setAcesso(null)} />}
      {toast}{dialogo}
    </DashShell>
  );
}
