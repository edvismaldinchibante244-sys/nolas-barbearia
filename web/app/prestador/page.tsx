'use client';
import { useState } from 'react';
import { api } from '../../lib/api';
import { dataCurta, erroApi, hojeISO, inteiro, maiuscula, mt } from '../../lib/format';
import { frase, mesExtenso, type Agora, type Paga } from '../../lib/mensalidade';
import { Escolhas, Field, PasswordField, SelectField, ValorField } from '../../components/form';
import { Busy, Notice, useConfirm, useToast } from '../../components/ui';
import { Calendar, CheckCircle, Lock, Mobile, User } from '../../components/icons';

type Regra = { valorMt: number; dia: number; inicio: string; numero: string; titular: string | null; ativa: boolean };
type Gestao = { regra: Regra | null; pagas: Paga[]; meios: string[]; agora: Agora | null };

/** A página de quem presta o sistema. O dono da barbearia não entra: pede o código que está no servidor. */
export default function Prestador() {
  // o código vive só nesta página aberta: fechar o separador é sair
  const [codigo, setCodigo] = useState(''); const [g, setG] = useState<Gestao | null>(null);
  const [f, setF] = useState<any>(null); const [meio, setMeio] = useState('M-Pesa');
  const [erro, setErro] = useState(''); const [busy, setBusy] = useState('');
  const [toast, notify] = useToast(); const [confirmar, ask] = useConfirm();
  const set = (k: string) => (v: string) => setF((s: any) => ({ ...s, [k]: v }));

  function receber(d: Gestao) {
    setG(d);
    const r = d.regra; const [a, m] = hojeISO().split('-').map(Number); const prox = m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`;
    setF({ valor: r ? String(r.valorMt) : '', dia: String(r?.dia ?? 5), inicio: r?.inicio || prox, numero: r?.numero || '', titular: r?.titular || '' });
  }
  async function pedir(nome: string, metodo: 'get' | 'put' | 'post' | 'delete', caminho: string, corpo?: any) {
    setBusy(nome); setErro('');
    try { const { data } = await api.request({ method: metodo, url: `/mensalidade/gestao${caminho}`, data: corpo, headers: { 'X-Codigo': encodeURIComponent(codigo.trim()) } }); receber(data); return true; }
    catch (e: any) { const t = erroApi(e, e?.response ? 'Não foi possível. Tente de novo.' : 'Sem ligação ao servidor. Espere um minuto e tente de novo.'); if (g) notify(t, 'bad'); else setErro(t); return false; }
    finally { setBusy(''); }
  }
  const entrar = (e: React.FormEvent) => { e.preventDefault(); if (!codigo.trim()) return setErro('Escreva o seu código.'); pedir('entrar', 'get', ''); };
  const definir = async (ativa: boolean) => {
    if (!inteiro(f.valor)) return notify('Escreva o valor da mensalidade.', 'bad');
    if (f.numero.replace(/\D/g, '').length < 9) return notify('Escreva o número completo para onde se paga.', 'bad');
    if (await pedir(ativa ? 'definir' : 'parar', 'put', '', { valorMt: inteiro(f.valor), dia: Number(f.dia), inicio: f.inicio, numero: f.numero, titular: f.titular, ativa })) notify(ativa ? 'Guardado. O dono já vê estes dados.' : 'Desligado. O dono deixou de ver a mensalidade.');
  };
  async function pago() {
    const a = g!.agora!, mes = a.mes, v = mt(g!.regra!.valorMt);
    if (!(await ask({ title: `Recebeu ${mesExtenso(mes)}?`, text: `Confirme que os ${v} já entraram por ${meio}. O dono passa a ver este mês como pago.`, confirm: 'Sim, está pago' }))) return;
    if (await pedir('pago', 'post', '/pago', { mes, meio })) notify(`${maiuscula(mesExtenso(mes))}: pago.`);
  }
  async function desfazer(p: Paga) {
    if (!(await ask({ title: `Desfazer ${mesExtenso(p.mes)}?`, text: 'O mês volta a aparecer ao dono como por pagar.', confirm: 'Desfazer', danger: true }))) return;
    if (await pedir('desfazer', 'delete', `/pago/${p.mes}`)) notify(`${maiuscula(mesExtenso(p.mes))} voltou a ficar por pagar.`);
  }

  const anos = Number(hojeISO().slice(0, 4)); const meses = [...new Set([...(f ? [f.inicio] : []), ...[anos, anos + 1].flatMap((a) => Array.from({ length: 12 }, (_, i) => `${a}-${String(i + 1).padStart(2, '0')}`))])].sort();
  const a = g?.agora, ligada = !!g?.regra?.ativa;
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[720px] px-5 py-14 sm:px-8 sm:py-20">
      <h1 className="display text-[clamp(2.4rem,7vw,4rem)] font-medium leading-[1]">Mensalidade</h1>
      <p className="mt-4 max-w-lg leading-relaxed text-cream/70">Página de quem presta o sistema. O dono da barbearia vê a conta, mas só daqui se marca como paga.</p>
      {!g || !f ? (
        <form onSubmit={entrar} noValidate className="ficha mt-10 max-w-md space-y-6">
          {erro && <Notice tone="bad">{erro}</Notice>}
          <PasswordField icon={Lock} label="O seu código" value={codigo} onChange={setCodigo} autoComplete="off" />
          <button disabled={!!busy} className="btn-gold !min-h-[52px] w-full"><Busy on={busy === 'entrar'} text="A abrir">Abrir</Busy></button>
        </form>
      ) : <>
        {ligada && a && (
          <section aria-labelledby="receber" className="mt-11 rounded-3xl border border-gold/45 p-6 sm:p-9">
            <h2 id="receber" className="text-sm text-muted">Próximo a receber</h2>
            <p className="display mt-2 text-[2.1rem] font-medium leading-tight">{maiuscula(mesExtenso(a.mes))}</p>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1"><span className="fig text-[2rem] font-bold tracking-tight text-goldHi">{mt(g.regra!.valorMt)}</span><span className={a.estado === 'atraso' ? 'font-semibold text-bad' : 'text-cream/80'}>{frase(a)}{a.atrasados > 1 && `, ${mt(a.aPagarMt)} no total`}</span></p>
            <div className="mt-7"><Escolhas label="Como foi pago" value={meio} onChange={setMeio} options={g.meios} /></div>
            <button type="button" onClick={pago} disabled={!!busy} className="btn-gold mt-7 !min-h-[56px] w-full text-base"><Busy on={busy === 'pago'}><CheckCircle size={17} /> Pago</Busy></button>
          </section>
        )}
        {!!g.pagas.length && <section aria-labelledby="ja" className="mt-12"><h2 id="ja" className="display text-[1.7rem] font-medium">Já recebidos</h2><ul className="mt-4 border-t border-line">{g.pagas.map((p) => (
          <li key={p.mes} className="flex items-center gap-4 border-b border-line py-3"><span className="min-w-0 flex-1"><span className="block font-semibold">{maiuscula(mesExtenso(p.mes))}</span><span className="mt-0.5 block text-sm text-muted">{mt(p.valorMt)} por {p.meio}, {dataCurta(p.pagoEm)}</span></span><button type="button" disabled={!!busy} onClick={() => desfazer(p)} className="btn-ghost btn-sm" aria-label={`Desfazer ${mesExtenso(p.mes)}`}>Desfazer</button></li>))}</ul></section>}
        <section aria-labelledby="regra" className="mt-14 border-t border-gold/35 pt-9">
          <h2 id="regra" className="display text-[1.7rem] font-medium">{ligada ? 'O que combinou com o dono' : 'Comece por aqui'}</h2>
          <p className="mt-2 leading-relaxed text-cream/70">{ligada ? 'O que mudar aqui muda no painel do dono.' : 'O dono só vê a mensalidade depois de guardar.'}</p>
          <form noValidate onSubmit={(e) => { e.preventDefault(); definir(true); }} className="ficha mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            <div className="sm:col-span-2"><ValorField label="Valor por mês" value={f.valor} onChange={set('valor')} placeholder="2500" /></div>
            <SelectField icon={Calendar} label="Vence no dia" value={f.dia} onChange={set('dia')} options={Array.from({ length: 28 }, (_, i) => String(i + 1))} />
            <SelectField icon={Calendar} label="Primeiro mês a pagar" value={f.inicio} onChange={set('inicio')} options={meses.map((m) => ({ value: m, label: maiuscula(mesExtenso(m)) }))} />
            <Field icon={Mobile} label="Número para onde pagam" type="tel" value={f.numero} onChange={set('numero')} placeholder="+258 84 000 0000" hint="Também recebe o aviso de pagamento no WhatsApp." maxLength={40} />
            <Field icon={User} label="Nome do titular" value={f.titular} onChange={set('titular')} hint="O nome que aparece no M-Pesa ou e-Mola." maxLength={100} />
            <div className="flex flex-wrap gap-3 sm:col-span-2"><button disabled={!!busy} className="btn-gold !min-h-[52px] max-sm:w-full"><Busy on={busy === 'definir'}>{ligada ? 'Guardar alterações' : 'Guardar e mostrar ao dono'}</Busy></button>
              {ligada && <button type="button" disabled={!!busy} onClick={() => definir(false)} className="btn-ghost !min-h-[52px] max-sm:w-full">Deixar de mostrar ao dono</button>}</div>
          </form>
        </section>
      </>}
      {toast}{confirmar}
    </main>
  );
}
