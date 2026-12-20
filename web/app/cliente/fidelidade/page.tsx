'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { Gift, Star, Crown, Diamond } from '../../../components/icons';

export default function Fidelidade() {
  const [points, setPoints] = useState(0);
  const [rewards, setRewards] = useState<any[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState('');

  useEffect(() => {
    api.get('/users/me').then((r) => setPoints(r.data?.loyaltyPoints ?? 0)).catch(() => {});
    api.get('/users/rewards').then((r) => setRewards(r.data)).catch(() => {});
  }, []);

  const next = rewards.find((r) => r.cost > points);
  const pct = next ? Math.min(100, Math.round((points / next.cost) * 100)) : 100;

  async function redeem(r: any) {
    if (!confirm(`Resgatar "${r.title}" por ${r.cost} pontos?`)) return;
    setBusy(r.id); setMsg(null);
    try {
      const { data } = await api.post('/users/me/redeem', { rewardId: r.id });
      setPoints(data.loyaltyPoints);
      setMsg({ ok: true, t: `Resgatado: ${r.title}. Apresente esta confirmação na barbearia.` });
    } catch (e: any) { setMsg({ ok: false, t: e?.response?.data?.message || 'Não foi possível resgatar.' }); }
    finally { setBusy(''); }
  }

  return (
    <main className="min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex justify-between items-center">
        <h1 className="display text-3xl">Programa de Fidelidade</h1>
        <Link href="/cliente" className="text-sm text-gold hover:text-goldHi">← Voltar</Link>
      </div>

      <section className="frame surface p-6 sm:p-8 mt-6 text-center">
        <Star size={30} className="text-gold mx-auto" />
        <p className="text-cream/50 text-sm mt-3">O seu saldo</p>
        <p className="display text-5xl text-gold mt-1">{points}</p>
        <p className="text-cream/50 text-sm">pontos</p>
        {next && (
          <div className="mt-6 max-w-sm mx-auto">
            <div className="h-2 rounded-full bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-cream/50 mt-2">Faltam {next.cost - points} pontos para {next.title}</p>
          </div>
        )}
        <p className="text-xs text-cream/40 mt-5 leading-relaxed">Ganhe pontos a cada atendimento concluído e troque por descontos exclusivos.</p>
      </section>

      {msg && <div role="status" className={`text-sm rounded-xl p-3 mt-4 border ${msg.ok ? 'bg-ok/10 text-ok border-ok/20' : 'bg-bad/10 text-bad border-bad/20'}`}>{msg.t}</div>}

      <h2 className="display text-xl mt-8 flex items-center gap-2"><Gift size={20} className="text-gold" /> Recompensas</h2>
      <div className="grid sm:grid-cols-2 gap-3 mt-4">
        {rewards.map((r) => {
          const can = points >= r.cost;
          return (
            <div key={r.id} className={`surface p-5 flex flex-col gap-3 ${can ? 'border-gold/30' : 'opacity-70'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium flex items-center gap-1.5">{r.title} {r.cost >= 700 && <Crown size={13} className="text-gold" />}</div>
                  <div className="text-xs text-cream/50 mt-0.5">{r.description}</div>
                </div>
                <span className="text-xs text-gold whitespace-nowrap">{r.cost} pts</span>
              </div>
              <button disabled={!can || busy === r.id} onClick={() => redeem(r)}
                className={can ? 'btn-gold text-sm py-2 disabled:opacity-60' : 'text-sm py-2 rounded-xl border border-line text-cream/40 cursor-not-allowed'}>
                {busy === r.id ? 'A resgatar...' : can ? 'Resgatar Agora' : 'Pontos insuficientes'}
              </button>
            </div>
          );
        })}
      </div>
      <div className="divider mt-12"><Diamond size={10} className="text-gold/50" /></div>
    </main>
  );
}
