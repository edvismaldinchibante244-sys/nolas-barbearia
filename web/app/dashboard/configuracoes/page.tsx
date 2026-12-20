'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { DashShell } from '../../../components/dash-shell';
import { Field } from '../../../components/form';
import { Crown, Phone, Mail, Home, Whatsapp, Instagram, Tiktok, Clock, Star } from '../../../components/icons';

const DAYS: [string, string][] = [['seg', 'Segunda'], ['ter', 'Terça'], ['qua', 'Quarta'], ['qui', 'Quinta'], ['sex', 'Sexta'], ['sab', 'Sábado'], ['dom', 'Domingo']];

export default function Configuracoes() {
  const [f, setF] = useState<any>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (v: any) => setF((s: any) => ({ ...s, [k]: v }));
  const setDay = (d: string, k: string, v: any) => setF((s: any) => ({ ...s, openingHours: { ...s.openingHours, [d]: { ...s.openingHours[d], [k]: v } } }));

  useEffect(() => { api.get('/settings').then((r) => setF(r.data)).catch(() => setMsg({ ok: false, t: 'Não foi possível carregar as configurações.' })); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const { id, updatedAt, createdAt, ...body } = f;
    try {
      const { data } = await api.patch('/settings', { ...body, slotIntervalMin: Number(f.slotIntervalMin), pointsPerBooking: Number(f.pointsPerBooking) });
      setF(data); setMsg({ ok: true, t: 'Configurações guardadas.' });
    } catch (e: any) { setMsg({ ok: false, t: e?.response?.data?.message || 'Erro ao guardar. Faça login como proprietário.' }); }
    finally { setBusy(false); }
  }

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-4xl">
        <h1 className="display text-3xl">Configurações da Barbearia</h1>
        <p className="text-cream/50 text-sm">Contactos, redes sociais e horário de funcionamento</p>
        {msg && <div role="status" className={`text-sm rounded-xl p-3 mt-5 border ${msg.ok ? 'bg-ok/10 text-ok border-ok/20' : 'bg-bad/10 text-bad border-bad/20'}`}>{msg.t}</div>}

        {!f ? <div className="surface p-10 mt-6 text-center text-cream/40 text-sm">A carregar...</div> : (
          <form onSubmit={save} className="flex flex-col gap-6 mt-6">
            <section className="surface p-5 grid sm:grid-cols-2 gap-3">
              <h2 className="display text-lg sm:col-span-2">Contactos</h2>
              <Field icon={Crown} label="Nome da barbearia" value={f.name || ''} onChange={set('name')} />
              <Field icon={Mail} label="Email" type="email" value={f.email || ''} onChange={set('email')} />
              <Field icon={Phone} label="Telefone" value={f.phone || ''} onChange={set('phone')} placeholder="+258 84 000 0000" />
              <Field icon={Whatsapp} label="WhatsApp" value={f.whatsapp || ''} onChange={set('whatsapp')} placeholder="+258 84 000 0000" />
              <Field icon={Home} label="Endereço" value={f.address || ''} onChange={set('address')} />
              <Field icon={Home} label="Cidade" value={f.city || ''} onChange={set('city')} placeholder="Maputo" />
            </section>

            <section className="surface p-5 grid sm:grid-cols-3 gap-3">
              <h2 className="display text-lg sm:col-span-3">Redes sociais</h2>
              <Field icon={Instagram} label="Instagram" value={f.instagram || ''} onChange={set('instagram')} placeholder="@royalcut" />
              <Field icon={Mail} label="Facebook" value={f.facebook || ''} onChange={set('facebook')} />
              <Field icon={Tiktok} label="TikTok" value={f.tiktok || ''} onChange={set('tiktok')} />
            </section>

            <section className="surface p-5">
              <h2 className="display text-lg">Horário de funcionamento</h2>
              <div className="flex flex-col gap-2 mt-4">
                {DAYS.map(([k, label]) => {
                  const h = f.openingHours?.[k] || { open: false, from: '08:00', to: '18:00' };
                  return (
                    <div key={k} className="flex items-center gap-3 border border-line rounded-xl px-4 py-2.5">
                      <span className="w-20 text-sm">{label}</span>
                      <button type="button" role="switch" aria-checked={h.open} aria-label={`${label} aberto`} onClick={() => setDay(k, 'open', !h.open)}
                        className={`w-10 h-6 rounded-full relative shrink-0 transition-colors ${h.open ? 'bg-gold' : 'bg-white/10'}`}>
                        <span className={`absolute top-1 w-4 h-4 rounded-full bg-ink transition-all ${h.open ? 'left-5' : 'left-1'}`} />
                      </button>
                      {h.open ? (
                        <div className="flex items-center gap-2 ml-auto text-sm">
                          <input type="time" aria-label={`${label} abre`} value={h.from} onChange={(e) => setDay(k, 'from', e.target.value)} className="bg-ink border border-line rounded-lg px-2 py-1 [color-scheme:dark]" />
                          <span className="text-cream/40">até</span>
                          <input type="time" aria-label={`${label} fecha`} value={h.to} onChange={(e) => setDay(k, 'to', e.target.value)} className="bg-ink border border-line rounded-lg px-2 py-1 [color-scheme:dark]" />
                        </div>
                      ) : <span className="ml-auto text-xs text-cream/40">Fechado</span>}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="surface p-5 grid sm:grid-cols-2 gap-3">
              <h2 className="display text-lg sm:col-span-2">Marcações e fidelidade</h2>
              <Field icon={Clock} label="Intervalo entre horários (min)" type="number" value={String(f.slotIntervalMin ?? 30)} onChange={set('slotIntervalMin')} />
              <Field icon={Star} label="Pontos por atendimento" type="number" value={String(f.pointsPerBooking ?? 10)} onChange={set('pointsPerBooking')} />
            </section>

            <button disabled={busy} className="btn-gold disabled:opacity-60">{busy ? 'A guardar...' : 'Guardar Configurações'}</button>
          </form>
        )}
      </div>
    </DashShell>
  );
}
