'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { dataCurta, erroApi, hojeISO, inteiro, maiuscula, mt } from '../../lib/format';
import { codigoQR } from '../../lib/qr';
import { carteira, frase, mesExtenso, type Agora, type Paga } from '../../lib/mensalidade';
import { Escolhas, Field, PasswordField, SelectField, ValorField } from '../../components/form';
import { CodigoField } from '../../components/codigo';
import { Busy, Notice, useConfirm, useToast } from '../../components/ui';
import { Alert, Calendar, CheckCircle, Lock, Logout, Mobile, User } from '../../components/icons';

type Regra = { valorMt: number; dia: number; inicio: string; numero: string; numero2: string | null; titular: string | null; ativa: boolean };
type Gestao = { regra: Regra | null; pagas: Paga[]; meios: string[]; agora: Agora | null; registos: { id: string; quando: string; rede: string; certo: boolean; oque: string }[] };
const SEM = 'Sem ligação ao servidor. Espere um minuto e tente de novo.';
const PARADO = 10 * 60_000;

/** O desenho que a app de códigos lê com a câmara. Feito aqui: a chave não passa por nenhum serviço de fora. */
function Qr({ texto }: { texto: string }) {
  const q = codigoQR(texto), n = q.length + 8;
  return <svg viewBox={`0 0 ${n} ${n}`} role="img" aria-label="Código para ler com a app" shapeRendering="crispEdges" className="w-full max-w-[240px] rounded-2xl bg-white"><path fill="#000" d={q.flatMap((l, y) => l.map((v, x) => (v ? `M${x + 4} ${y + 4}h1v1h-1z` : ''))).join('')} /></svg>;
}

/** A página de quem presta o sistema. O dono da barbearia não entra: pede o código do servidor e o número do telemóvel do prestador. */
export default function Prestador() {
  // tudo vive só nesta página aberta: fechar o separador é sair, e a página não diz a estranhos para que serve
  const sessao = useRef(''); const [passo, setPasso] = useState<'codigo' | 'numero' | 'ligar'>('codigo'); const [numero, setNumero] = useState(''); const [ligar, setLigar] = useState<{ chave: string; uri: string } | null>(null);
  const [codigo, setCodigo] = useState(''); const [g, setG] = useState<Gestao | null>(null);
  const [f, setF] = useState<any>(null); const [meio, setMeio] = useState('M-Pesa');
  const [erro, setErro] = useState(''); const [busy, setBusy] = useState('');
  const [toast, notify] = useToast(); const [confirmar, ask] = useConfirm();
  const set = (k: string) => (v: string) => setF((s: any) => ({ ...s, [k]: v }));

  function receber(d: Gestao) {
    setG(d);
    const r = d.regra; const [a, m] = hojeISO().split('-').map(Number); const prox = m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`;
    setF({ valor: r ? String(r.valorMt) : '', dia: String(r?.dia ?? 5), inicio: r?.inicio || prox, numero: r?.numero || '', numero2: r?.numero2 || '', titular: r?.titular || '' });
  }
  const fechar = useCallback((t = '') => { sessao.current = ''; setG(null); setF(null); setCodigo(''); setNumero(''); setLigar(null); setPasso('codigo'); setErro(t); }, []);
  const aberta = !!g;
  // 10 minutos sem mexer fecham a página; o servidor fecha a sessão pela mesma regra
  useEffect(() => {
    if (!aberta) return; let ultimo = Date.now(); const mexeu = () => { ultimo = Date.now(); };
    const ev = ['pointerdown', 'keydown', 'scroll']; ev.forEach((x) => addEventListener(x, mexeu, { passive: true }));
    const t = setInterval(() => { if (Date.now() - ultimo > PARADO) fechar('Fechámos por segurança, porque esteve 10 minutos parado.'); }, 5000);
    return () => { clearInterval(t); ev.forEach((x) => removeEventListener(x, mexeu)); };
  }, [aberta, fechar]);

  async function pedir(nome: string, metodo: 'get' | 'put' | 'post' | 'delete', caminho: string, corpo?: any) {
    setBusy(nome); setErro('');
    try { const { data } = await api.request({ method: metodo, url: `/mensalidade/gestao${caminho}`, data: corpo, headers: { 'X-Sessao': sessao.current } }); receber(data); return true; }
    catch (e: any) { const t = erroApi(e, SEM); if (e?.response?.status === 403 || !g) fechar(t); else notify(t, 'bad'); return false; }
    finally { setBusy(''); }
  }
  async function entrar(e: React.FormEvent) {
    e.preventDefault(); setErro('');
    if (!codigo.trim()) return setErro('Escreva o código.');
    if (passo !== 'codigo' && numero.length !== 6) return setErro('Escreva os 6 números que estão na app.');
    setBusy('entrar');
    try {
      const { data } = await api.post('/mensalidade/gestao/entrar', { codigo: codigo.trim(), ...(passo !== 'codigo' && { numero }) });
      if (data.ligar) { setLigar(data.ligar); setNumero(''); setPasso('ligar'); } else if (data.pedirNumero) setPasso('numero');
      else { sessao.current = data.sessao; setCodigo(''); setNumero(''); setLigar(null); await pedir('entrar', 'get', ''); }
    } catch (x: any) { setNumero(''); setErro(erroApi(x, SEM)); } finally { setBusy(''); }
  }
  const sair = () => { api.post('/mensalidade/gestao/sair', {}, { headers: { 'X-Sessao': sessao.current } }).catch(() => {}); fechar(); };
  const definir = async (ativa: boolean) => {
    if (!inteiro(f.valor)) return notify('Escreva o valor da mensalidade.', 'bad');
    if (f.numero.replace(/\D/g, '').length < 9) return notify('Escreva o número completo para onde se paga.', 'bad');
    if (f.numero2.trim() && f.numero2.replace(/\D/g, '').length < 9) return notify('O segundo número está incompleto.', 'bad');
    if (await pedir(ativa ? 'definir' : 'parar', 'put', '', { valorMt: inteiro(f.valor), dia: Number(f.dia), inicio: f.inicio, numero: f.numero, numero2: f.numero2, titular: f.titular, ativa })) notify(ativa ? 'Guardado. O dono já vê estes dados.' : 'Desligado. O dono deixou de ver a mensalidade.');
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
      {!g || !f ? (
        <form onSubmit={entrar} noValidate className="ficha mx-auto max-w-md space-y-7">
          <h1 className="display text-[2.6rem] font-medium leading-[1]">{passo === 'ligar' ? 'Ligue o seu telemóvel' : 'Acesso reservado'}</h1>
          {erro && <Notice tone="bad">{erro}</Notice>}
          {passo === 'codigo' && <PasswordField icon={Lock} label="Código" value={codigo} onChange={setCodigo} autoComplete="off" />}
          {passo === 'ligar' && ligar && <>
            <ol className="list-decimal space-y-2.5 pl-5 leading-relaxed text-cream/80 marker:text-gold"><li>Instale a app Google Authenticator no seu telemóvel.</li><li>Na app, toque em + e leia este código.</li><li>Escreva em baixo os 6 números que aparecem.</li></ol>
            <Qr texto={ligar.uri} />
            <p className="text-sm leading-relaxed text-muted">Está a usar o próprio telemóvel? <a href={ligar.uri} className="link">Abrir na app</a>, ou escreva lá esta chave: <span className="mt-2 block select-all break-all font-semibold tracking-wider text-cream">{ligar.chave.match(/.{4}/g)!.join(' ')}</span></p>
          </>}
          {passo !== 'codigo' && <CodigoField value={numero} onChange={setNumero} />}
          <button disabled={!!busy} className="btn-gold !min-h-[52px] w-full"><Busy on={busy === 'entrar'} text="A verificar">{passo === 'codigo' ? 'Continuar' : 'Entrar'}</Busy></button>
          {passo !== 'codigo' && <button type="button" onClick={() => fechar()} className="link min-h-[44px]">Voltar ao início</button>}
        </form>
      ) : <>
        <header className="flex items-start justify-between gap-5"><div><h1 className="display text-[clamp(2.4rem,7vw,4rem)] font-medium leading-[1]">Mensalidade</h1><p className="mt-4 max-w-md leading-relaxed text-cream/70">O dono da barbearia vê a conta, mas só daqui se marca como paga.</p></div><button type="button" onClick={sair} className="btn-ghost shrink-0"><Logout size={14} /> Sair</button></header>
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
            <Field icon={Mobile} label="Primeiro número" type="tel" value={f.numero} onChange={set('numero')} placeholder="+258 84 000 0000" hint={`${carteira(f.numero) ? `${carteira(f.numero)}. ` : ''}Os avisos do dono chegam ao WhatsApp deste número.`} maxLength={40} />
            <Field icon={Mobile} label="Segundo número (se tiver)" type="tel" value={f.numero2} onChange={set('numero2')} placeholder="+258 86 000 0000" hint={carteira(f.numero2) ? `${carteira(f.numero2)}.` : 'Por exemplo, o do e-Mola.'} maxLength={40} />
            <div className="sm:col-span-2"><Field icon={User} label="Nome do titular" value={f.titular} onChange={set('titular')} hint="O nome que aparece no M-Pesa ou e-Mola." maxLength={100} /></div>
            <div className="flex flex-wrap gap-3 sm:col-span-2"><button disabled={!!busy} className="btn-gold !min-h-[52px] max-sm:w-full"><Busy on={busy === 'definir'}>{ligada ? 'Guardar alterações' : 'Guardar e mostrar ao dono'}</Busy></button>
              {ligada && <button type="button" disabled={!!busy} onClick={() => definir(false)} className="btn-ghost !min-h-[52px] max-sm:w-full">Deixar de mostrar ao dono</button>}</div>
          </form>
        </section>
        <section aria-labelledby="reg" className="mt-14 border-t border-gold/35 pt-9">
          <h2 id="reg" className="display text-[1.7rem] font-medium">Quem passou por aqui</h2>
          <p className="mt-2 leading-relaxed text-cream/70">Se vir «Código certo, número errado» e não foi o senhor, alguém sabe o seu código: troque-o já no servidor.</p>
          <ul className="mt-5 border-t border-line">{g.registos.map((r) => <li key={r.id} className="flex items-start gap-3.5 border-b border-line py-3.5">{r.certo ? <CheckCircle size={15} className="mt-1 shrink-0 text-ok" /> : <Alert size={15} className="mt-1 shrink-0 text-bad" />}<span className="min-w-0"><span className={`block ${r.certo ? '' : 'text-bad'}`}>{r.oque}</span><span className="mt-0.5 block break-all text-sm text-muted">{new Date(r.quando).toLocaleString('pt-PT', { timeZone: 'Africa/Maputo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}, rede {r.rede}</span></span></li>)}</ul>
        </section>
      </>}
      {toast}{confirmar}
    </main>
  );
}
