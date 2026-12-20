'use client';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../../lib/api';
import { DashShell } from '../../../components/dash-shell';
import { Wallet, Chart, Users, Scissors, Star } from '../../../components/icons';

const mt = (n: number) => `${Math.round(n).toLocaleString('pt-PT')} MT`;

export default function Relatorios() {
  const [d, setD] = useState<any>(null);
  const [rev, setRev] = useState<{ labels: string[]; values: number[] }>({ labels: [], values: [] });
  const [top, setTop] = useState<any[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);

  useEffect(() => {
    api.get('/stats/dashboard').then((r) => setD(r.data)).catch(() => {});
    api.get('/stats/revenue').then((r) => setRev(r.data)).catch(() => {});
    api.get('/stats/top-services').then((r) => setTop(r.data.items || [])).catch(() => {});
    api.get('/barbers').then((r) => setBarbers(r.data)).catch(() => {});
  }, []);

  const max = useMemo(() => Math.max(1, ...rev.values), [rev]);
  const cards = [
    { t: 'Receita total', v: mt(d?.revenueMt || 0), Ic: Wallet },
    { t: 'Despesas', v: mt(d?.expensesMt || 0), Ic: Chart },
    { t: 'Comissões', v: mt(d?.commissionsMt || 0), Ic: Users },
    { t: 'Lucro líquido', v: mt(d?.profitMt || 0), Ic: Star, hi: true },
  ];

  function exportCsv() {
    const rows = [['Mês', 'Receita (MT)'], ...rev.labels.map((l, i) => [l, String(rev.values[i])]), [], ['Serviço', 'Marcações', '%'], ...top.map((s) => [s.name, String(s.count), String(s.pct)])];
    const blob = new Blob([rows.map((r) => r.join(';')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'relatorio-royal-cut.csv'; a.click();
  }

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div><h1 className="display text-3xl">Relatórios</h1><p className="text-cream/50 text-sm">Receitas, lucros, serviços e barbeiros</p></div>
          <button onClick={exportCsv} className="btn-gold text-sm self-start">Exportar CSV</button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          {cards.map((c) => (
            <div key={c.t} className={`surface p-4 ${c.hi ? 'border-gold/30' : ''}`}>
              <c.Ic size={18} className="text-gold" />
              <div className={`display text-xl mt-3 ${c.hi ? 'text-gold' : ''}`}>{c.v}</div>
              <div className="text-xs text-cream/50">{c.t}</div>
            </div>
          ))}
        </div>

        <section className="surface p-5 mt-6">
          <h2 className="display text-lg">Receita mensal (12 meses)</h2>
          <div className="flex items-end gap-2 h-48 mt-5" role="img" aria-label="Gráfico de receita mensal">
            {rev.labels.map((l, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full rounded-t-md bg-gold/80 hover:bg-gold transition-colors min-h-[2px]" style={{ height: `${(rev.values[i] / max) * 100}%` }} title={`${l}: ${mt(rev.values[i])}`} />
                <span className="text-[10px] text-cream/50">{l}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <section className="surface p-5">
            <h2 className="display text-lg flex items-center gap-2"><Scissors size={18} className="text-gold" /> Serviços mais procurados</h2>
            <div className="flex flex-col gap-3 mt-4">
              {top.map((s) => (
                <div key={s.name}>
                  <div className="flex justify-between text-sm"><span>{s.name}</span><span className="text-cream/50">{s.count} · {s.pct}%</span></div>
                  <div className="h-1.5 rounded-full bg-white/10 mt-1.5"><div className="h-full rounded-full bg-gold" style={{ width: `${s.pct}%` }} /></div>
                </div>
              ))}
              {top.length === 0 && <p className="text-sm text-cream/40">Sem dados ainda.</p>}
            </div>
          </section>
          <section className="surface p-5">
            <h2 className="display text-lg flex items-center gap-2"><Users size={18} className="text-gold" /> Barbeiros</h2>
            <div className="flex flex-col gap-2 mt-4">
              {[...barbers].sort((a, b) => (b.rating || 0) - (a.rating || 0)).map((b) => (
                <div key={b.id} className="flex items-center justify-between text-sm border-b border-line pb-2 last:border-0">
                  <span>{b.user?.name}</span>
                  <span className="text-cream/50 text-xs">{b.commissionPct}% · <span className="text-gold">{(b.rating || 0).toFixed(1)}</span> ({b.reviewsCount})</span>
                </div>
              ))}
              {barbers.length === 0 && <p className="text-sm text-cream/40">Sem barbeiros.</p>}
            </div>
          </section>
        </div>
      </div>
    </DashShell>
  );
}
