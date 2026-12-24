'use client';
import { indo } from '../lib/sinal';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '../lib/api';
import { logout } from '../lib/auth';
import { maiuscula } from '../lib/format';
import { Guilhoche } from './guilhoche';
import { Avatar } from './ui';
import { Arrow, ChevronDown, Close, Crown, External, Logout, Star, User as UserIc, type IconType } from './icons';

type Resumo = { pontos: number; vip: boolean; premio?: { title: string; cost: number }; proxima?: any };

/** A conta num relance: quem é, os pontos, a próxima marcação e os atalhos. No telemóvel sobe do fundo do ecrã. */
export function MenuConta({ user }: { user: any }) {
  const path = usePathname(); const router = useRouter();
  const [aberto, setAberto] = useState(false); const [r, setR] = useState<Resumo | null>(null);
  const caixa = useRef<HTMLDivElement>(null); const botao = useRef<HTMLButtonElement>(null);
  const fechar = useCallback((foco = false) => { setAberto(false); if (foco) botao.current?.focus(); }, []);
  useEffect(() => fechar(), [path, fechar]);
  useEffect(() => {
    if (!aberto) return;
    Promise.all([api.get('/users/me'), api.get('/users/rewards'), api.get('/bookings/me')]).then(([m, p, b]) => {
      const hoje = new Date(); hoje.setHours(0, 0, 0, 0); const pontos = m.data.loyaltyPoints ?? 0;
      setR({ pontos, vip: !!m.data.isVip, premio: p.data.find((x: any) => x.cost > pontos), proxima: b.data.filter((x: any) => x.status !== 'DONE' && x.status !== 'CANCELLED' && new Date(x.date) >= hoje).sort((x: any, y: any) => +new Date(x.date) - +new Date(y.date) || x.time.localeCompare(y.time))[0] });
    }).catch(() => {});
    const fora = (e: MouseEvent) => { if (!caixa.current?.contains(e.target as Node)) fechar(); };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return fechar(true);
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const l = Array.from(caixa.current?.querySelectorAll<HTMLElement>('[data-item]') || []).filter((x) => x.offsetParent !== null); const i = l.indexOf(document.activeElement as HTMLElement);
      e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus();
    };
    const largo = window.matchMedia('(min-width: 640px)').matches; if (!largo) document.body.style.overflow = 'hidden';
    document.addEventListener('mousedown', fora); document.addEventListener('keydown', tecla);
    return () => { document.body.style.overflow = ''; document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', tecla); };
  }, [aberto, fechar]);

  const d = r?.proxima && new Date(r.proxima.date);
  const linha = (href: string, Ic: IconType, t: string, s: string, extra = '') => (
    <Link data-item href={href} onClick={() => fechar()} aria-current={path === href ? 'page' : undefined} className={`group/i flex items-center gap-4 rounded-2xl p-3 transition-colors duration-200 hover:bg-white/[.05] ${extra}`}>
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border transition-colors duration-300 group-hover/i:border-gold group-hover/i:bg-gold group-hover/i:text-ink ${path === href ? 'border-gold bg-gold text-ink' : 'border-gold/30 text-gold'}`}><Ic size={16} /></span>
      <span className="min-w-0 flex-1"><span className="block font-semibold">{t}</span><span className="mt-0.5 block truncate text-[13px] text-muted">{s}</span></span><Arrow size={11} className="text-gold/60 transition-transform duration-500 ease-expo group-hover/i:translate-x-1" /></Link>
  );
  return (
    <div ref={caixa} className="relative">
      <button ref={botao} type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} aria-haspopup="true" aria-label="A minha conta" className={`flex items-center gap-3 rounded-full border p-1 pr-4 transition-colors duration-300 ${aberto ? 'border-gold bg-gold/10' : 'border-line hover:border-gold/60'}`}>
        <Avatar name={user?.name} src={user?.avatarUrl} size={42} /><span className="hidden max-w-[130px] truncate text-sm font-medium lg:block">{user?.name?.split(' ')[0]}</span><ChevronDown size={9} className={`text-gold transition-transform duration-500 ease-expo ${aberto ? 'rotate-180' : ''}`} /></button>

      {aberto && <>
        <div aria-hidden onClick={() => fechar()} className="enter-fade fixed inset-0 z-40 h-screen bg-black/70 sm:hidden" />
        <div role="region" aria-label="Menu da conta" className="menu-conta z-50 overflow-hidden border border-gold/40 bg-panel shadow-float max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:rounded-t-[28px] max-sm:pb-[env(safe-area-inset-bottom)] sm:absolute sm:right-0 sm:top-[62px] sm:w-[400px] sm:rounded-[26px]">
          <div className="group relative isolate overflow-hidden bg-[linear-gradient(150deg,#E8CB88_0%,#D3AC5B_45%,#C0943F_100%)] p-6 pb-7 text-ink"><Guilhoche className="-z-10 !text-ink" cx={330} cy={60} rx={160} ry={60} n={44} viewBox="0 0 400 230" opacity={0.28} />
            <button type="button" onClick={() => fechar(true)} aria-label="Fechar menu" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-ink text-goldHi sm:hidden"><Close size={14} /></button>
            <div className="flex items-center gap-5"><span className="rounded-full bg-ink"><Avatar name={user?.name} src={user?.avatarUrl} size={76} /></span><div className="min-w-0 max-sm:pr-10"><p className="display text-balance break-words text-[1.65rem] font-medium leading-[1.05]">{user?.name}</p><p className="mt-1.5 truncate text-[13px]">{user?.email}</p></div></div>
            <Link data-item href="/cliente/fidelidade" onClick={() => fechar()} className="mt-7 block rounded-lg focus-visible:!outline-ink"><span className="flex items-end justify-between gap-4"><span className="flex items-baseline gap-2"><span className="fig text-[3rem] font-bold leading-none tracking-tight">{r ? r.pontos.toLocaleString('pt-PT') : '—'}</span><span className="text-sm">pontos</span></span>{r?.vip ? <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-goldHi"><Crown size={11} /> VIP</span> : null}</span>
              <span className="mt-4 block"><span aria-hidden className="block h-1.5 overflow-hidden rounded-full bg-ink/25"><span className="block h-full rounded-full bg-ink transition-[width] duration-1000 ease-expo" style={{ width: `${r?.premio ? Math.min(100, (r.pontos / r.premio.cost) * 100) : r ? 100 : 0}%` }} /></span></span><span className="mt-2.5 block min-h-[20px] text-[13px] font-medium">{r && (r.premio ? <>Faltam {r.premio.cost - r.pontos} para {r.premio.title.toLowerCase()}</> : 'Já pode trocar por qualquer recompensa')}</span></Link>
          </div>
          <Link data-item href={d ? '/cliente/historico' : '/cliente/marcar'} onClick={() => fechar()} className="group/m flex min-h-[86px] items-center gap-5 border-y-2 border-dotted border-gold/30 px-6 py-4 transition-colors hover:bg-white/[.04]">
            {d ? <><span className="w-12 shrink-0 text-center"><span className="fig block text-[2.1rem] font-semibold leading-none text-goldHi">{d.getDate()}</span><span className="mt-1 block text-xs text-muted">{maiuscula(d.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', ''))}</span></span><span className="min-w-0 flex-1"><span className="block text-[13px] text-muted">Próxima marcação</span><span className="num mt-0.5 block truncate font-semibold">{r!.proxima.time}, {r!.proxima.service?.name}</span></span></>
              : <span className="min-w-0 flex-1"><span className="block text-[13px] text-muted">{r ? 'Nada marcado por agora' : 'A sua agenda'}</span><span className="mt-0.5 block font-semibold text-goldHi">Marcar atendimento</span></span>}
            <Arrow size={13} className="text-gold transition-transform duration-500 ease-expo group-hover/m:translate-x-1" /></Link>
          <nav aria-label="Conta" className="p-3">{linha('/cliente/perfil', UserIc, 'Perfil', 'Dados, foto e senha')}{linha('/cliente/avaliacoes', Star, 'Avaliar', 'Diga como correu', 'md:hidden')}{linha('/', External, 'Ver site', 'Serviços, equipa e contactos')}</nav>
          <div className="border-t border-line p-4"><button data-item type="button" onClick={() => { logout(); indo(); router.push('/'); }} className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl border border-line text-sm font-semibold text-cream/85 transition-colors duration-200 hover:border-bad/60 hover:bg-bad/[.08] hover:text-bad"><Logout size={14} /> Terminar sessão</button></div>
        </div></>}
    </div>
  );
}
