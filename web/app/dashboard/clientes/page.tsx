'use client';
import { useMemo, useState } from 'react';
import { api } from '../../../lib/api';
import { linkWa, msgCliente } from '../../../lib/mensagens';
import { useData } from '../../../lib/use-data';
import { useQueryOnce } from '../../../lib/use-query';
import { dataCurta, erroApi, mt } from '../../../lib/format';
import { useAgendaEquipa } from '../../../components/day-board';
import { Photo } from '../../../components/photo';
import { Guilhoche } from '../../../components/guilhoche';
import { SenhaInicial, type Acesso } from '../../../components/senha-inicial';
import { MemberCard } from '../../../components/member-card';
import { precoDaMarcacao } from '../../../lib/agenda';
import { DashShell } from '../../../components/dash-shell';
import { Contador, Escolhas, Field, Grupo, SearchField, Toggle } from '../../../components/form';
import { BookingStatus, Busy, DataState, Drawer, Empty, Page, Rows, useConfirm, useToast } from '../../../components/ui';
import { Calendar, Crown, Gift, Mail, Phone, Plus, Star, User as UserIc, Users, Whatsapp } from '../../../components/icons';

const vazio = { name: '', email: '', phone: '', birthDate: '', gender: '', isVip: false, loyaltyPoints: '0' };

const POR_PAGINA = 24;
const VOLTAS = [96, 62, 118, 44];
const inicial = (n: string) => n.trim().charAt(0).toUpperCase() || '?';

/** O retrato do cliente: a cara grande, o que falta para o prémio e quando vem. O VIP é de ouro. */
function Retrato({ c, i, visitas, proxima, lido, premios, onAbrir, onVip }: { c: any; i: number; visitas: any[]; proxima?: any; lido: boolean; premios: any[] | null; onAbrir: () => void; onVip: () => void }) {
  const vip = !!c.isVip; const tel = (c.phone || '').replace(/\D/g, ''); const ultima = visitas.at(-1); const pontos = c.loyaltyPoints ?? 0;
  const ordem = [...(premios || [])].sort((a, b) => a.cost - b.cost); const premio = ordem.find((x) => x.cost > pontos);
  const quando = !lido ? '' : proxima ? `Vem a ${dataCurta(proxima.date).slice(0, 5)}, às ${proxima.time}` : ultima ? `${visitas.length} ${visitas.length === 1 ? 'visita' : 'visitas'}, última a ${dataCurta(ultima.date).slice(0, 5)}` : 'Ainda não veio';
  return (
    <li className={`enter group relative isolate flex overflow-hidden rounded-[26px] border transition-[border-color,transform,box-shadow] duration-500 ease-expo hover:-translate-y-1.5 hover:shadow-[0_34px_50px_-28px_rgba(0,0,0,.95)] sm:flex-col ${vip ? 'border-goldHi bg-gold text-ink' : 'border-gold/25 bg-[#121110] hover:border-gold'}`} style={{ animationDelay: `${Math.min(i, 9) * 55}ms` }}>
      <button type="button" onClick={onAbrir} aria-label={`Abrir ficha de ${c.name}`} className={`absolute inset-0 z-[1] rounded-[26px] focus-visible:!outline-offset-[-5px] ${vip ? 'focus-visible:!outline-ink' : ''}`} />
      <div className="relative w-[116px] shrink-0 overflow-hidden sm:aspect-[1/.92] sm:w-full">
        <Photo src={c.avatarUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_22%] transition-transform duration-1000 ease-expo group-hover:scale-[1.05]" fallback={
          <span className={`absolute inset-0 grid place-items-center ${vip ? 'bg-[linear-gradient(150deg,#F0DDAE,#D3AC5B_58%,#B98F42)]' : 'bg-[radial-gradient(circle_at_50%_40%,#3A2C14,#17130C_68%,#121110)]'}`}>
            <Guilhoche className={vip ? '!text-ink' : ''} cx={150} cy={138} rx={150} ry={VOLTAS[i % 4]} n={44} viewBox="0 0 300 276" opacity={vip ? 0.3 : 0.34} />
            <span aria-hidden className={`display relative text-[5rem] font-medium leading-none sm:text-[11rem] ${vip ? 'text-ink' : 'text-goldHi'}`}>{inicial(c.name)}</span></span>} />
        <button type="button" aria-pressed={vip} onClick={onVip} aria-label={`${c.name} é VIP`} title={vip ? 'Tirar de VIP' : 'Tornar VIP'} className={`absolute left-2.5 top-2.5 z-[2] flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border text-[13px] font-bold transition-colors duration-300 sm:left-auto sm:right-4 sm:top-4 ${vip ? 'border-ink bg-ink px-4 text-goldHi hover:bg-cardHi' : 'border-gold/45 bg-ink/80 text-cream hover:border-gold hover:bg-gold hover:text-ink'}`}><Crown size={15} />{vip && 'VIP'}</button>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <h2 className="display line-clamp-2 text-balance break-words text-[1.5rem] font-medium leading-[1.08] sm:text-[1.75rem]">{c.name}</h2>
        <p className={`num mt-2 text-[15px] ${vip ? '' : 'text-cream/75'}`}>{c.phone}</p>
        <div className="mt-auto pt-6">
          <p className="flex items-baseline gap-2"><span className={`fig text-[2rem] font-bold leading-none tracking-tight ${vip ? '' : 'text-goldHi'}`}>{pontos.toLocaleString('pt-PT')}</span><span className="text-sm">{pontos === 1 ? 'ponto' : 'pontos'}</span></p>
          {!!ordem.length && <><span aria-hidden className={`mt-3 block h-1.5 overflow-hidden rounded-full ${vip ? 'bg-ink/25' : 'bg-cream/15'}`}><span className={`block h-full rounded-full ${vip ? 'bg-ink' : 'bg-gold'}`} style={{ width: `${premio ? Math.min(100, (pontos / premio.cost) * 100) : 100}%` }} /></span>
            <span className={`mt-2.5 block text-sm leading-snug ${vip ? '' : 'text-cream/75'}`}>{premio ? <>{premio.cost - pontos === 1 ? 'Falta' : 'Faltam'} {premio.cost - pontos} para {premio.title}</> : 'Já chega para todos os prémios'}</span></>}
        </div>
        <div className="mt-5 flex min-h-[48px] items-center justify-between gap-3">
          <p className={`num text-[15px] font-semibold leading-snug ${proxima && !vip ? 'text-goldHi' : ''}`}>{quando}</p>
          {tel && <a href={linkWa(msgCliente(c.name, proxima), c.phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp de ${c.name}`} title="Escrever no WhatsApp" className={`relative z-[2] grid h-12 w-12 shrink-0 place-items-center rounded-full transition-colors duration-300 ${vip ? 'bg-ink text-goldHi hover:bg-cardHi focus-visible:!outline-ink' : 'bg-gold text-ink hover:bg-goldHi'}`}><Whatsapp size={20} /></a>}
        </div>
      </div>
    </li>
  );
}

export default function Clientes() {
  const barbeiros = useData<any[]>('/barbers'); const agenda = useAgendaEquipa(barbeiros.data);
  const premios = useData<any[]>('/users/rewards');
  const [filtro, setFiltro] = useState<'todos' | 'vip' | 'novos' | 'anos'>('todos'); const [ate, setAte] = useState(POR_PAGINA);
  const lista = useData<any[]>('/users', (d) => d.filter((u: any) => u.role === 'CLIENT'));
  const [termo, setTermo] = useState('');
  const [mode, setMode] = useState<null | 'new' | string>(null);
  const [f, setF] = useState<any>(vazio);
  const [history, setHistory] = useState<any[] | null>(null);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const [acesso, setAcesso] = useState<Acesso | null>(null);
  const [toast, notify] = useToast();
  const [dialogo, ask] = useConfirm();
  const set = (k: string) => (v: any) => setF((s: any) => ({ ...s, [k]: v }));
  useQueryOnce('q', setTermo);

  const agora = new Date(); const todos = lista.data || [];
  const passa: Record<typeof filtro, (c: any) => boolean> = {
    todos: () => true, vip: (c) => !!c.isVip,
    novos: (c) => { const d = new Date(c.createdAt); return d.getMonth() === agora.getMonth() && d.getFullYear() === agora.getFullYear(); },
    anos: (c) => !!c.birthDate && new Date(c.birthDate).getUTCMonth() === agora.getMonth(),
  };
  const filtros: [typeof filtro, string][] = [['todos', 'Todos'], ['vip', 'VIP'], ['novos', 'Novos este mês'], ['anos', 'Fazem anos este mês']];
  const t = termo.trim().toLowerCase(); const tel = termo.replace(/\s/g, '');
  const filtered = todos.filter((c) => passa[filtro](c) && (!t || c.name.toLowerCase().includes(t) || c.phone?.replace(/\s/g, '').includes(tel) || c.email?.toLowerCase().includes(t)));
  const porCliente = useMemo(() => {
    const m: Record<string, { feitas: any[]; proxima?: any }> = {}; const hoje = new Date().setHours(0, 0, 0, 0);
    const l = Object.values(agenda.todas || {}).flat().sort((a, b) => (a.date.slice(0, 10) + a.time).localeCompare(b.date.slice(0, 10) + b.time));
    for (const b of l) { const x = (m[b.clientId] ||= { feitas: [] }); if (b.status === 'DONE') x.feitas.push(b); else if (!x.proxima && b.status !== 'CANCELLED' && new Date(b.date).getTime() >= hoje) x.proxima = b; }
    return m;
  }, [agenda.todas]);
  async function vip(c: any) {
    try { await api.patch(`/users/${c.id}`, { isVip: !c.isVip }); notify(c.isVip ? `${c.name} deixou de ser VIP.` : `${c.name} é agora cliente VIP.`); lista.reload(); } catch (e) { notify(erroApi(e, 'Não foi possível alterar o cliente.'), 'bad'); }
  }

  function openNew() { setMode('new'); setF(vazio); setErr(''); }
  function openEdit(c: any) {
    setMode(c.id); setErr(''); setHistory(null);
    setF({ name: c.name, email: c.email, phone: c.phone || '', birthDate: c.birthDate ? c.birthDate.slice(0, 10) : '', gender: c.gender || '', isVip: !!c.isVip, loyaltyPoints: String(c.loyaltyPoints ?? 0) });
    api.get(`/bookings/client/${c.id}`).then((r) => setHistory(r.data)).catch(() => setHistory([]));
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!f.name.trim() || !f.email.trim() || !f.phone.trim()) return setErr('Preencha nome, email e telefone.');
    setBusy(true);
    const body = { ...f, loyaltyPoints: Number(f.loyaltyPoints) || 0 };
    try {
      if (mode === 'new') { const { data } = await api.post('/users', body); setAcesso({ nome: data.name, email: data.email, phone: data.phone, senha: data.senhaInicial }); }
      else { await api.patch(`/users/${mode}`, body); notify('Cliente atualizado.'); }
      setMode(null); lista.reload();
    } catch (e) { setErr(erroApi(e, 'Não foi possível guardar. Entre como proprietário e tente de novo.')); }
    finally { setBusy(false); }
  }

  async function apagarCliente() {
    const c = todos.find((x: any) => x.id === mode);
    const nome = c?.name || 'este cliente';
    if (!(await ask({ title: 'Apagar cliente', text: `«${nome}» será apagado para sempre, com as marcações e avaliações dele.`, confirm: 'Apagar', danger: true }))) return;
    try { await api.delete(`/users/${mode}`); setMode(null); lista.reload(); notify(`${nome} foi apagado.`); } catch (e) { setErr(erroApi(e, 'Não foi possível apagar o cliente.')); }
  }
  const spent = (history || []).filter((h) => h.status === 'DONE').reduce((s, h) => s + precoDaMarcacao(h), 0);

  const pontos = Number(f.loyaltyPoints) || 0;
  const premio = (premios.data || []).filter((x) => x.cost > pontos).sort((a, b) => a.cost - b.cost)[0];

  return (
    <DashShell>
      <Page largo>
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
          <div><h1 className="display text-[clamp(3rem,6.4vw,5.8rem)] font-medium leading-[.95]">Clientes</h1><p className="mt-4 text-cream/70">Toque num cliente para abrir a ficha.</p></div>
          <button type="button" onClick={openNew} className="btn-gold !min-h-[62px] !px-8 !text-base max-sm:w-full"><Plus size={16} /> Novo cliente</button>
        </header>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Mostrar" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">{filtros.map(([k, nome]) => { const on = filtro === k; return (
            <button key={k} type="button" aria-pressed={on} onClick={() => { setFiltro(k); setAte(POR_PAGINA); }} className={`flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-full border px-5 text-sm font-medium transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-line text-cream/80 hover:border-gold/60 hover:text-goldHi'}`}>{nome}<span className={`fig ${on ? 'font-bold' : 'text-gold'}`}>{lista.data ? todos.filter(passa[k]).length : '—'}</span></button>); })}</div>
          <SearchField label="Nome, telefone ou email" value={termo} onChange={(v) => { setTermo(v); setAte(POR_PAGINA); }} />
        </div>

        <div className="mt-7">
          <DataState q={lista} what="os clientes" empty={<Empty icon={Users} title="Ainda não há clientes" action={<button onClick={openNew} className="btn-gold btn-sm">Adicionar o primeiro</button>}>Quem criar conta no site aparece aqui.</Empty>}>
            <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3 2xl:grid-cols-4">
              {filtered.slice(0, ate).map((c, i) => <Retrato key={c.id} c={c} i={i} visitas={porCliente[c.id]?.feitas || []} proxima={porCliente[c.id]?.proxima} lido={!!agenda.todas} premios={premios.data} onAbrir={() => openEdit(c)} onVip={() => vip(c)} />)}
            </ul>
            {!filtered.length && <p className="grid min-h-[200px] place-items-center rounded-[24px] border border-dashed border-line px-6 text-center text-sm text-muted">{t ? `Nenhum cliente corresponde a «${termo.trim()}».` : filtro === 'vip' ? 'Ainda não há clientes VIP. Toque na coroa de um cliente para o tornar VIP.' : filtro === 'anos' ? 'Nenhum cliente com data de nascimento neste mês.' : 'Nenhum cliente novo este mês.'}</p>}
            {filtered.length > ate && <div className="mt-9 text-center"><button type="button" onClick={() => setAte((n) => n + 24)} className="btn-ghost">Mostrar mais {Math.min(24, filtered.length - ate)}</button></div>}
          </DataState>
        </div>
      </Page>
      {mode && (
        <Drawer title={mode === 'new' ? 'Novo cliente' : 'Ficha do cliente'} description={mode === 'new' ? 'No fim aparece a senha para dar ao cliente.' : undefined} onClose={() => setMode(null)} onSubmit={save} erro={err}
          lado={<div className="w-full max-w-[460px]"><MemberCard name={f.name.trim() || 'Nome do cliente'} points={pontos} vip={f.isVip} since={mode === 'new' ? new Date().toISOString() : todos.find((c) => c.id === mode)?.createdAt} />
            {mode !== 'new' && history && <dl className="mt-9 grid grid-cols-2 gap-8 border-t border-gold/30 pt-7">{([[String(history.filter((h) => h.status === 'DONE').length), 'visitas concluídas'], [mt(spent), 'em serviços']]).map(([v, k]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-2 text-sm text-muted">{k}</dt><dd className="fig whitespace-nowrap text-[1.9rem] font-semibold leading-none tracking-tight sm:text-[2.4rem]">{v}</dd></div>)}</dl>}
            {premio && <p className="mt-8 flex items-center gap-3 text-cream/85"><Gift size={16} className="shrink-0 text-gold" /><span>Faltam <strong className="num font-semibold text-goldHi">{premio.cost - pontos}</strong> pontos para {premio.title}.</span></p>}</div>}
          footer={<>{mode !== 'new' && <button type="button" onClick={apagarCliente} className="btn-danger mr-auto">Apagar</button>}<button type="button" onClick={() => setMode(null)} className="btn-ghost">Cancelar</button><button disabled={busy} className="btn-gold"><Busy on={busy}>{mode === 'new' ? 'Adicionar cliente' : 'Guardar alterações'}</Busy></button></>}>
          <Grupo titulo="Quem é">
            <Field nobre label="Nome completo" value={f.name} onChange={set('name')} placeholder="Nome e apelido" />
            <div className="space-y-8">
              <Field icon={Calendar} label="Data de nascimento" type="date" value={f.birthDate} onChange={set('birthDate')} />
              <Escolhas label="Sexo" value={f.gender} onChange={set('gender')} options={['Masculino', 'Feminino', 'Outro', 'Prefiro não dizer']} />
            </div>
          </Grupo>
          <Grupo titulo="Contacto">
            <Field icon={Phone} label="Telefone / WhatsApp" type="tel" value={f.phone} onChange={set('phone')} placeholder="+258 84 123 4567" />
            <Field icon={Mail} label="Email" type="email" value={f.email} onChange={set('email')} placeholder="nome@email.com" hint="É com este email que o cliente entra." />
          </Grupo>
          <Grupo titulo="Fidelidade">
            <Contador label="Pontos de fidelidade" value={f.loyaltyPoints} onChange={set('loyaltyPoints')} passo={10} unidade="pontos" />
            <Toggle on={f.isVip} onClick={() => set('isVip')(!f.isVip)} label="Cliente VIP" hint="Recebe o cartão de ouro e as promoções VIP" />
          </Grupo>
          {mode !== 'new' && (
            <Grupo titulo="Histórico" texto={history ? `${history.length} ${history.length === 1 ? 'marcação' : 'marcações'}, ${mt(spent)} gastos` : undefined}>
              {!history ? <Rows n={2} /> : history.length ? (
                <ol className="relative space-y-6 border-l border-gold/35 pl-7">{history.map((h) => (
                  <li key={h.id} className="relative flex items-start justify-between gap-3"><span aria-hidden className={`absolute -left-[34px] top-1.5 h-3 w-3 rounded-full border-2 ${h.status === 'DONE' ? 'border-gold bg-gold' : 'border-gold/50 bg-panel'}`} /><div className="min-w-0"><p className="font-medium">{h.service?.name}</p><p className="num mt-1 text-[13px] text-muted">{dataCurta(h.date)}, {h.time}{h.barber?.user?.name ? `, ${h.barber.user.name}` : ''}</p></div><BookingStatus status={h.status} /></li>
                ))}</ol>
              ) : <p className="text-cream/70">Este cliente ainda não tem marcações.</p>}
            </Grupo>
          )}
        </Drawer>
      )}
      {acesso && <SenhaInicial acesso={acesso} onClose={() => setAcesso(null)} />}
      {toast}{dialogo}
    </DashShell>
  );
}
