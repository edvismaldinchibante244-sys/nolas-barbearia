'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { Calendar, Clock, Diamond, Close } from '../../../components/icons';

const meta: Record<string, { t: string; c: string }> = {
  PENDING: { t: 'Pendente', c: 'text-warn bg-warn/10 border-warn/20' },
  CONFIRMED: { t: 'Confirmado', c: 'text-ok bg-ok/10 border-ok/20' },
  IN_PROGRESS: { t: 'Em Atendimento', c: 'text-gold bg-gold/10 border-gold/20' },
  DONE: { t: 'Concluído', c: 'text-cream/60 bg-white/5 border-line' },
  CANCELLED: { t: 'Cancelado', c: 'text-bad bg-bad/10 border-bad/20' },
};
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];
const editable = (s: string) => s === 'PENDING' || s === 'CONFIRMED';
const todayISO = () => new Date().toISOString().slice(0, 10);

export default function Historico() {
  const [items, setItems] = useState<any[]>([]);
  const [tab, setTab] = useState<'next' | 'past'>('next');
  const [editing, setEditing] = useState<any | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/bookings/me').then((r) => setItems(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const upcoming = items.filter((x) => editable(x.status) || x.status === 'IN_PROGRESS');
  const past = items.filter((x) => !upcoming.includes(x));
  const list = tab === 'next' ? upcoming : past;

  async function cancel(id: string) {
    if (!confirm('Tem a certeza que quer cancelar esta marcação?')) return;
    try { await api.patch(`/bookings/${id}/cancel`); setMsg({ ok: true, t: 'Marcação cancelada.' }); load(); }
    catch (e: any) { setMsg({ ok: false, t: e?.response?.data?.message || 'Não foi possível cancelar.' }); }
  }

  function openReschedule(x: any) {
    setEditing(x); setDate(new Date(x.date).toISOString().slice(0, 10)); setTime(x.time); setMsg(null);
  }

  async function reschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !time) return;
    setBusy(true);
    try {
      await api.patch(`/bookings/${editing.id}/reschedule`, { date, time });
      setMsg({ ok: true, t: 'Marcação reagendada. Aguarda nova confirmação.' }); setEditing(null); load();
    } catch (e: any) { setMsg({ ok: false, t: e?.response?.data?.message || 'Não foi possível reagendar.' }); }
    finally { setBusy(false); }
  }

  return (
    <main className="min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="display text-3xl">Minhas Marcações</h1>
          <p className="text-cream/50 text-sm mt-1">Confirme, reagende ou cancele os seus atendimentos.</p>
        </div>
        <Link href="/cliente" className="text-sm text-gold hover:text-goldHi">← Voltar</Link>
      </div>

      <div role="tablist" className="flex gap-2 mt-6">
        {([['next', `Próximas (${upcoming.length})`], ['past', `Histórico (${past.length})`]] as const).map(([k, t]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-xl text-sm border transition ${tab === k ? 'bg-gold/15 border-gold/40 text-gold' : 'border-line text-cream/60 hover:text-cream'}`}>
            {t}
          </button>
        ))}
      </div>

      {msg && <div role="status" className={`text-sm rounded-xl p-3 mt-4 border ${msg.ok ? 'bg-ok/10 text-ok border-ok/20' : 'bg-bad/10 text-bad border-bad/20'}`}>{msg.t}</div>}

      {list.length === 0 && (
        <div className="surface p-10 text-center mt-6">
          <Calendar size={34} className="text-gold/60 mx-auto" />
          <p className="text-cream/60 mt-4">{tab === 'next' ? 'Não tem marcações por vir.' : 'Ainda não tem histórico.'}</p>
          <Link href="/cliente/marcar" className="btn-gold inline-flex mt-5 text-sm">Marcar agora</Link>
        </div>
      )}

      <div className="flex flex-col gap-3 mt-6">
        {list.map((x) => {
          const m = meta[x.status] || meta.PENDING;
          const d = new Date(x.date);
          return (
            <div key={x.id} className="surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-14 shrink-0 rounded-xl bg-gold/10 border border-gold/20 text-center py-2">
                <div className="text-[10px] uppercase text-cream/50">{d.toLocaleDateString('pt-PT', { weekday: 'short' })}</div>
                <div className="display text-xl text-gold leading-none">{d.getDate()}</div>
                <div className="text-[10px] uppercase text-cream/50">{d.toLocaleDateString('pt-PT', { month: 'short' })}</div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium">{x.service?.name}</div>
                <div className="text-xs text-cream/50 mt-0.5">{x.time}{x.barber?.user?.name ? ` · ${x.barber.user.name}` : ''}</div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs rounded-full px-3 py-1 border ${m.c}`}>{m.t}</span>
                {editable(x.status) && (
                  <>
                    <button onClick={() => openReschedule(x)} className="text-xs rounded-full px-3 py-1 border border-gold/30 text-gold hover:bg-gold/10">Reagendar</button>
                    <button onClick={() => cancel(x.id)} className="text-xs rounded-full px-3 py-1 border border-line text-cream/60 hover:text-bad hover:border-bad/40">Cancelar</button>
                  </>
                )}
                {x.status === 'DONE' && (
                  <Link href="/cliente/avaliacoes" className="text-xs rounded-full px-3 py-1 border border-gold/30 text-gold hover:bg-gold/10">Avaliar</Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-sm grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="resched-title">
          <form onSubmit={reschedule} className="surface p-6 w-full max-w-md">
            <div className="flex items-start justify-between">
              <div>
                <h2 id="resched-title" className="display text-xl">Reagendar</h2>
                <p className="text-xs text-cream/50 mt-1">{editing.service?.name}{editing.barber?.user?.name ? ` · ${editing.barber.user.name}` : ''}</p>
              </div>
              <button type="button" onClick={() => setEditing(null)} aria-label="Fechar" className="text-cream/50 hover:text-cream"><Close size={18} /></button>
            </div>
            <label className="block mt-5">
              <span className="text-[11px] text-cream/50 flex items-center gap-1.5"><Calendar size={13} /> Nova data</span>
              <input type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full bg-ink border border-line rounded-xl p-3 text-sm focus:border-gold/60 outline-none [color-scheme:dark]" />
            </label>
            <div className="mt-4">
              <span className="text-[11px] text-cream/50 flex items-center gap-1.5"><Clock size={13} /> Novo horário</span>
              <div className="grid grid-cols-4 gap-2 mt-1.5">
                {SLOTS.map((s) => (
                  <button type="button" key={s} onClick={() => setTime(s)} aria-pressed={time === s}
                    className={`text-xs py-2 rounded-lg border transition ${time === s ? 'border-gold bg-gold/15 text-gold' : 'border-line text-cream/70 hover:border-gold/40'}`}>{s}</button>
                ))}
              </div>
            </div>
            <button disabled={busy} className="btn-gold w-full mt-6 disabled:opacity-60">{busy ? 'A guardar...' : 'Confirmar Reagendamento'}</button>
          </form>
        </div>
      )}

      <div className="divider mt-12"><Diamond size={10} className="text-gold/50" /></div>
    </main>
  );
}
