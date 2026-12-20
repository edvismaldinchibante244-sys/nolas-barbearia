'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { DashShell } from '../../../components/dash-shell';
import { Field, SelectField, OptionCards } from '../../../components/form';
import type { DashboardStats } from '@royal-cut/types';
import { Wallet, Chart, User as UserIc, Scissors, Calendar, Box } from '../../../components/icons';

const METODOS = [
  { value: 'CASH', label: 'Numerário', icon: Wallet },
  { value: 'MPESA', label: 'M-Pesa', icon: Chart },
  { value: 'EMOLA', label: 'e-Mola', icon: Chart },
  { value: 'CARD', label: 'Cartão', icon: Box },
];
const rotulo: Record<string, string> = { CASH: 'Numerário', MPESA: 'M-Pesa', EMOLA: 'e-Mola', CARD: 'Cartão' };
const hoje = () => new Date().toISOString().slice(0, 10);

export default function Financeiro() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [pay, setPay] = useState({ clientId: '', serviceId: '', amountMt: '', method: 'CASH' });
  const [exp, setExp] = useState({ description: '', category: 'Produtos', amountMt: '', date: hoje() });
  const [ok, setOk] = useState('');

  const load = () => {
    api.get('/stats/dashboard').then((r) => setStats(r.data)).catch(() => {});
    api.get('/payments').then((r) => setPayments(r.data)).catch(() => {});
    api.get('/expenses').then((r) => setExpenses(r.data)).catch(() => {});
    api.get('/users').then((r) => setClients(r.data.filter((u: any) => u.role === 'CLIENT'))).catch(() => {});
    api.get('/services').then((r) => setServices(r.data)).catch(() => {});
  };
  useEffect(() => { load(); }, []);
  const flash = (m: string) => { setOk(m); setTimeout(() => setOk(''), 3000); };

  async function addPay() {
    if (!pay.amountMt) return;
    await api.post('/payments', { ...pay, clientId: pay.clientId || null, serviceId: pay.serviceId || null });
    setPay({ clientId: '', serviceId: '', amountMt: '', method: 'CASH' }); flash('Pagamento registado ✔'); load();
  }
  async function addExp() {
    if (!exp.amountMt || !exp.description) return;
    await api.post('/expenses', { ...exp, date: new Date(exp.date).toISOString() });
    setExp({ description: '', category: 'Produtos', amountMt: '', date: hoje() }); flash('Despesa registada ✔'); load();
  }
  const mt = (n = 0) => `${n.toLocaleString('pt-PT')} MT`;

  return (
    <DashShell>
      <div className="p-4 sm:p-6 md:p-8 mx-auto max-w-5xl">
        <h1 className="display text-3xl">Financeiro</h1>
        <p className="text-cream/45 text-sm">Pagamentos, despesas e resultado do negócio</p>
        {ok && <div className="bg-ok/10 text-ok text-sm rounded-xl p-3 mt-5 border border-ok/20">{ok}</div>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {[['Receita', stats?.revenueMt, '#3FBF7F'], ['Despesas', stats?.expensesMt, '#E06A5A'], ['Comissões', stats?.commissionsMt, '#D4AF37'], ['Lucro', stats?.profitMt, '#F6DF9B']].map(([t, v, c]: any) => (
            <div key={t} className="frame surface p-4">
              <div className="text-xs text-cream/45">{t}</div>
              <div className="display text-xl mt-1" style={{ color: c }}>{mt(v)}</div>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          {/* Pagamento */}
          <div className="surface p-5 sm:p-6">
            <h3 className="display text-lg flex items-center gap-2"><Wallet size={18} className="text-gold" /> Registar Pagamento</h3>
            <p className="text-xs text-cream/45 mt-0.5 mb-4">Registe o pagamento do atendimento</p>
            <div className="space-y-3">
              <SelectField icon={UserIc} label="Cliente" value={pay.clientId} onChange={(v: string) => setPay({ ...pay, clientId: v })}
                placeholder="Selecionar cliente" options={clients.map((c) => ({ value: c.id, label: c.name }))} />
              <SelectField icon={Scissors} label="Serviço" value={pay.serviceId} placeholder="Selecionar serviço"
                onChange={(v: string) => { const s = services.find((x) => x.id === v); setPay({ ...pay, serviceId: v, amountMt: s ? String(s.priceMt) : pay.amountMt }); }}
                options={services.map((s) => ({ value: s.id, label: `${s.name} · ${s.priceMt} MT` }))} />
              <Field icon={Wallet} label="Valor (MT)" value={pay.amountMt} onChange={(v: string) => setPay({ ...pay, amountMt: v })} placeholder="1.000" />
              <div>
                <div className="text-[11px] text-cream/50 mb-2">Forma de Pagamento</div>
                <OptionCards options={METODOS} value={pay.method} onChange={(v: string) => setPay({ ...pay, method: v })} cols={4} />
              </div>
              <button onClick={addPay} className="btn-gold w-full">Confirmar Pagamento</button>
            </div>
          </div>

          {/* Despesa */}
          <div className="surface p-5 sm:p-6">
            <h3 className="display text-lg flex items-center gap-2"><Chart size={18} className="text-gold" /> Registar Despesa</h3>
            <p className="text-xs text-cream/45 mt-0.5 mb-4">Controle os custos da barbearia</p>
            <div className="space-y-3">
              <Field icon={Chart} label="Descrição" value={exp.description} onChange={(v: string) => setExp({ ...exp, description: v })} placeholder="Compra de produtos (shampoo, cera...)" />
              <SelectField icon={Box} label="Categoria" value={exp.category} onChange={(v: string) => setExp({ ...exp, category: v })}
                placeholder="Selecionar" options={['Produtos', 'Renda', 'Salários', 'Equipamento', 'Água e Luz', 'Marketing', 'Outros']} />
              <Field icon={Wallet} label="Valor (MT)" value={exp.amountMt} onChange={(v: string) => setExp({ ...exp, amountMt: v })} placeholder="12.000" />
              <Field icon={Calendar} label="Data" type="date" value={exp.date} onChange={(v: string) => setExp({ ...exp, date: v })} />
              <button onClick={addExp} className="btn-ghost w-full">Registar Despesa</button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="surface p-5">
            <div className="font-medium mb-3">Últimos pagamentos</div>
            {payments.slice(0, 6).map((p) => (
              <div key={p.id} className="flex justify-between py-2 border-b border-line/50 last:border-0 text-sm">
                <span className="text-cream/65 truncate pr-2">{p.service?.name || p.client?.name || 'Pagamento'} · {rotulo[p.method]}</span>
                <span className="gold-text display shrink-0">{mt(p.amountMt)}</span>
              </div>
            ))}
            {payments.length === 0 && <div className="text-cream/35 text-sm">Sem pagamentos.</div>}
          </div>
          <div className="surface p-5">
            <div className="font-medium mb-3">Últimas despesas</div>
            {expenses.slice(0, 6).map((e) => (
              <div key={e.id} className="flex justify-between py-2 border-b border-line/50 last:border-0 text-sm">
                <span className="text-cream/65 truncate pr-2">{e.description} · {e.category}</span>
                <span className="text-bad display shrink-0">-{mt(e.amountMt)}</span>
              </div>
            ))}
            {expenses.length === 0 && <div className="text-cream/35 text-sm">Sem despesas.</div>}
          </div>
        </div>
      </div>
    </DashShell>
  );
}
