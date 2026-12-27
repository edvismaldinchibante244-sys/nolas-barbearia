'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { agoraMaputo, DIAS, erroApi, inteiro } from '../../../lib/format';
import { minutos, relogio } from '../../../lib/agenda';
import { Mensalidade } from '../../../components/mensalidade';
import { MudarSenha } from '../../../components/mudar-senha';
import { DashShell } from '../../../components/dash-shell';
import { Field, Switch } from '../../../components/form';
import { Placa } from '../../../components/placa';
import { Busy, LoadError, Page, Rows, useToast } from '../../../components/ui';
import { ChevronDown, City, Crown, Facebook, Instagram, Mail, Phone, Pin, Refresh, Star, Tiktok, Whatsapp } from '../../../components/icons';

const TEXTO = ['name', 'phone', 'whatsapp', 'email', 'address', 'city', 'instagram', 'facebook', 'tiktok'];
const FECHADO = { open: false, from: '08:00', to: '18:00' };
const INTERVALOS = [15, 20, 30, 45, 60];
const INI = 300, FIM = 1440; // a barra do dia vai das 05:00 à meia-noite
const HORAS = Array.from({ length: (1410 - INI) / 30 + 1 }, (_, i) => relogio(INI + i * 30));
const limpar = (d: any) => ({ ...d, ...Object.fromEntries(TEXTO.map((k) => [k, d[k] || ''])) });

const Seccao = ({ id, title, text, children }: { id: string; title: string; text: string; children: React.ReactNode }) => (
  <section aria-labelledby={id} className="border-t border-gold/35 pb-16 pt-9"><h2 id={id} className="display text-[1.9rem] font-medium leading-tight sm:text-[2.5rem]">{title}</h2><p className="mt-2.5 max-w-xl leading-relaxed text-cream/70">{text}</p><div className="mt-9">{children}</div></section>
);
/** hora em 24 h, igual em todos os computadores (o campo do navegador mostrava AM e PM) */
function Hora({ label, value, onChange, mau }: { label: string; value: string; onChange: (v: string) => void; mau?: boolean }) {
  const op = HORAS.includes(value) ? HORAS : [...HORAS, value].sort();
  return <span className={`relative flex min-h-[48px] items-center rounded-xl border bg-ink transition-colors focus-within:border-gold ${mau ? 'border-bad' : 'border-line hover:border-gold/50'}`}><select aria-label={label} aria-invalid={mau} value={value} onChange={(e) => onChange(e.target.value)} className="fig w-full cursor-pointer appearance-none bg-transparent py-2 pl-4 pr-9 text-lg font-semibold outline-none">{op.map((h) => <option key={h} className="bg-card">{h}</option>)}</select><ChevronDown size={9} className="pointer-events-none absolute right-3.5 text-gold" /></span>;
}
const endereco = (v: string, base: string) => (!v.trim() ? undefined : /^https?:\/\//.test(v) ? v : `${base}${v.trim().replace(/^@/, '')}`);

export default function Configuracoes() {
  const [f, setF] = useState<any>(null); const [guardado, setGuardado] = useState<any>(null);
  const [falhou, setFalhou] = useState(false); const [busy, setBusy] = useState(false); const [hoje, setHoje] = useState('');
  const [toast, notify] = useToast();
  const set = (k: string) => (v: any) => setF((s: any) => ({ ...s, [k]: v }));
  const setDay = (d: string, x: Record<string, any>) => setF((s: any) => ({ ...s, openingHours: { ...s.openingHours, [d]: { ...FECHADO, ...s.openingHours?.[d], ...x } } }));
  const receber = (d: any) => { const x = limpar(d); setF(x); setGuardado(x); };
  const load = () => { setFalhou(false); api.get('/settings').then((r) => receber(r.data)).catch(() => setFalhou(true)); };
  useEffect(() => { load(); setHoje(agoraMaputo().dia); }, []);
  const sujo = !!f && JSON.stringify(f) !== JSON.stringify(guardado);
  const trocado = (h: any) => h?.open && h.from >= h.to; const mauDia = f && DIAS.find(([k]) => trocado(f.openingHours?.[k]));

  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!f || !sujo) return;
    if (!f.name.trim()) return notify('Escreva o nome da barbearia.', 'bad');
    if (mauDia) return notify(`${mauDia[1]}: a hora de fecho tem de ser depois da abertura.`, 'bad');
    setBusy(true);
    const corpo = { ...Object.fromEntries(TEXTO.map((k) => [k, f[k]])), openingHours: Object.fromEntries(DIAS.map(([k]) => [k, f.openingHours?.[k] || FECHADO])), slotIntervalMin: Number(f.slotIntervalMin), pointsPerBooking: Number(f.pointsPerBooking) };
    try { const { data } = await api.patch('/settings', corpo); receber(data); notify('Configurações guardadas. O site já mostra os novos dados.'); }
    catch (e) { notify(erroApi(e, 'Não foi possível guardar. Tente de novo.'), 'bad'); }
    finally { setBusy(false); }
  }
  const primeiro = f && DIAS.find(([k]) => f.openingHours?.[k]?.open && !trocado(f.openingHours[k]));
  const copiar = () => { const h = f.openingHours[primeiro![0]]; setF((s: any) => ({ ...s, openingHours: Object.fromEntries(DIAS.map(([k]) => { const x = s.openingHours?.[k] || FECHADO; return [k, x.open ? { ...x, from: h.from, to: h.to } : x]; })) })); };
  const semIndicativo = (v: string) => (v.trim() && !/^\s*(\+|00)/.test(v) ? 'Comece por +258, para o link abrir o WhatsApp.' : undefined);

  return (
    <DashShell>
      <Page largo>
        <header><h1 className="display text-[clamp(2.7rem,6.4vw,5.8rem)] font-medium leading-[.95]">Configurações</h1><p className="mt-4 text-cream/70">A placa da porta. O que mudar aqui muda no site.</p></header>
        <div className="mt-12 grid items-start gap-x-16 gap-y-14 xl:grid-cols-[400px_minmax(0,1fr)]">
          <aside aria-label="Pré-visualização da placa" className="mx-auto w-full max-w-[420px] xl:sticky xl:top-24">{f ? <Placa nome={f.name} horario={f.openingHours} telefone={f.phone} whatsapp={f.whatsapp} morada={[f.address, f.city].filter(Boolean).join(', ')} hoje={hoje} /> : <div className="skeleton h-[560px] rounded-[26px]" />}</aside>
          <div className={`min-w-0 ${sujo ? 'pb-28' : ''}`}>
            <form id="cfg" onSubmit={save} noValidate>
              {falhou ? <div className="surface"><LoadError onRetry={load} what="as configurações" /></div> : !f ? <Rows n={6} /> : <>
                <Seccao id="s-cont" title="Nome e contactos" text="Só aparecem no site os campos que preencher.">
                  <div className="grande grid gap-x-10 gap-y-7 sm:grid-cols-2">
                    <div className="sm:col-span-2"><Field icon={Crown} label="Nome da barbearia" value={f.name} onChange={set('name')} maxLength={160} /></div>
                    <Field icon={Phone} label="Telefone" type="tel" value={f.phone} onChange={set('phone')} placeholder="+258 84 000 0000" />
                    <Field icon={Whatsapp} label="WhatsApp" type="tel" value={f.whatsapp} onChange={set('whatsapp')} placeholder="+258 84 000 0000" hint={semIndicativo(f.whatsapp)} />
                    <Field icon={Pin} label="Endereço" value={f.address} onChange={set('address')} placeholder="Rua e número" maxLength={160} />
                    <Field icon={City} label="Cidade" value={f.city} onChange={set('city')} placeholder="Beira" maxLength={160} />
                    <div className="sm:col-span-2"><Field icon={Mail} label="Email" type="email" value={f.email} onChange={set('email')} placeholder="ola@bsnnolas.mz" /></div>
                  </div>
                </Seccao>
                <Seccao id="s-hor" title="Horário" text="Diz aos clientes quando está aberto e define as horas que podem marcar.">
                  {primeiro && <button type="button" onClick={copiar} className="btn-ghost mb-7 !rounded-3xl !whitespace-normal text-left"><Refresh size={12} /> Usar o horário de {primeiro[1].toLowerCase()} em todos os dias abertos</button>}
                  <ul>{DIAS.map(([k, label]) => { const h = f.openingHours?.[k] || FECHADO, mau = trocado(h), a = Math.max(0, ((minutos(h.from) - INI) / (FIM - INI)) * 100), b = Math.max(0, ((minutos(h.to) - INI) / (FIM - INI)) * 100 - a); return (
                    <li key={k} className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-4 border-b border-line py-5 first:border-t sm:grid-cols-[auto_8rem_minmax(0,1fr)]">
                      <Switch on={h.open} onClick={() => setDay(k, { open: !h.open })} label={`${label}: aberto`} />
                      <span className={`display text-[1.5rem] font-medium leading-tight ${h.open ? '' : 'text-cream/45'}`}>{label}{k === hoje && <span className="ml-2.5 align-middle font-sans text-xs font-semibold text-goldHi">hoje</span>}</span>
                      {h.open ? <div className="col-span-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:col-span-1 sm:ml-auto sm:w-full sm:max-w-[300px]"><Hora label={`${label}: abre às`} value={h.from} onChange={(v) => setDay(k, { from: v })} mau={mau} /><span className="text-sm text-muted">às</span><Hora label={`${label}: fecha às`} value={h.to} onChange={(v) => setDay(k, { to: v })} mau={mau} /></div>
                        : <span className="col-span-2 text-cream/60 sm:col-span-1 sm:text-right">Encerrado</span>}
                      <span aria-hidden className="relative col-span-2 h-2 overflow-hidden rounded-full bg-line sm:col-span-3">{h.open && !mau && <span className="absolute inset-y-0 rounded-full bg-gold transition-[left,width] duration-700 ease-expo" style={{ left: `${a}%`, width: `${b}%` }} />}</span>
                      {mau && <p role="alert" className="col-span-2 text-sm text-bad sm:col-span-3">A hora de fecho tem de ser depois da abertura.</p>}
                    </li>); })}</ul>
                </Seccao>
                <Seccao id="s-marc" title="Marcações e pontos" text="Os pontos entram na conta do cliente quando o atendimento é concluído.">
                  <fieldset><legend className="text-sm text-muted">De quantos em quantos minutos se pode marcar</legend>
                    <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3">{[...new Set([...INTERVALOS, Number(f.slotIntervalMin) || 30])].sort((a, b) => a - b).map((n) => { const on = Number(f.slotIntervalMin) === n; return <button key={n} type="button" aria-pressed={on} aria-label={`${n} minutos`} onClick={() => set('slotIntervalMin')(n)} className={`flex min-h-[84px] flex-col items-center justify-center rounded-2xl border transition-colors duration-300 ${on ? 'border-gold bg-gold text-ink' : 'border-line hover:border-gold/60'}`}><span className="fig text-[1.7rem] font-semibold leading-none sm:text-[2.1rem]">{n}</span><span className={`mt-1.5 text-xs ${on ? '' : 'text-muted'}`}>min</span></button>; })}</div></fieldset>
                  <div className="grande mt-9 max-w-sm"><Field icon={Star} label="Pontos por atendimento" inputMode="numeric" value={String(f.pointsPerBooking ?? 10)} onChange={(v) => set('pointsPerBooking')(Math.min(240, inteiro(v)))} hint={Number(f.pointsPerBooking) > 0 ? `Dez atendimentos dão ${Number(f.pointsPerBooking) * 10} pontos.` : 'Com zero, os clientes não ganham pontos.'} /></div>
                </Seccao>
                <Seccao id="s-redes" title="Redes sociais" text="Escreva o nome de utilizador ou cole o endereço completo. Se não tiver, deixe vazio.">
                  <div className="grande grid gap-x-10 gap-y-7 sm:grid-cols-2">
                    <Field icon={Instagram} label="Instagram" value={f.instagram} onChange={set('instagram')} placeholder="@bsnnolas" maxLength={160} hint={endereco(f.instagram, 'instagram.com/')} />
                    <Field icon={Facebook} label="Facebook" value={f.facebook} onChange={set('facebook')} placeholder="bsnnolas" maxLength={160} hint={endereco(f.facebook, 'facebook.com/')} />
                    <Field icon={Tiktok} label="TikTok" value={f.tiktok} onChange={set('tiktok')} placeholder="@bsnnolas" maxLength={160} hint={endereco(f.tiktok, 'tiktok.com/@')} />
                  </div>
                </Seccao>
              </>}
            </form>
            <Mensalidade />
            <Seccao id="s-senha" title="A sua senha" text="A conta de proprietário vê tudo. Se ainda usa a senha inicial, mude-a já."><div className="grande"><MudarSenha /></div></Seccao>
          </div>
        </div>
      </Page>
      {sujo && (
        <div className="enter fixed inset-x-0 bottom-0 z-30 border-t border-gold/50 bg-panel px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3.5 sm:px-8 lg:left-[var(--menu)]"><div className="mx-auto flex max-w-[1264px] items-center justify-between gap-4"><p className="text-sm text-cream/85 max-sm:sr-only">Tem alterações por guardar. O site ainda mostra as antigas.</p>
          <div className="flex gap-2.5 max-sm:w-full max-sm:[&>*]:flex-1"><button type="button" onClick={() => setF(guardado)} disabled={busy} className="btn-ghost !min-h-[50px]">Desfazer</button><button form="cfg" disabled={busy} className="btn-gold !min-h-[50px] !px-7"><Busy on={busy}>Guardar alterações</Busy></button></div></div></div>
      )}
      {toast}
    </DashShell>
  );
}
