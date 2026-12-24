'use client';
import { indo } from '../lib/sinal';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@royal-cut/types';
import { getUser, logout } from '../lib/auth';
import { Brasao } from './logo';
import { MenuLateral } from './menu-lateral';
import { Avatar, Modal } from './ui';
import { Bell, ChevronRight, Close, External, Menu, Search, type IconType } from './icons';

export type NavItem = { t: string; href: string; Ic: IconType };
export type NavGroup = { title?: string; items: NavItem[] };
export type Aviso = { t: string; href: string };
export type Resultado = { t: string; sub: string; href: string };

let memoria: boolean | null = null; // menu encolhido, lembrado entre páginas

/** Moldura única das áreas do proprietário, barbeiro e cliente. */
export function AppShell({ groups, role, tabs, alerts, onSearch, children }: {
  groups: NavGroup[]; role: string; tabs?: NavItem[]; alerts?: Aviso[];
  /** resultados extra da pesquisa (ex.: clientes) */ onSearch?: () => Promise<Resultado[]>; children: React.ReactNode;
}) {
  const path = usePathname(); const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [menu, setMenu] = useState(false); const [estreito, setEstreito] = useState(!!memoria);
  useEffect(() => { if (memoria === null) { try { memoria = localStorage.getItem('rc:menu') === 'estreito'; } catch { memoria = false; } setEstreito(memoria); } }, []);
  const [busca, setBusca] = useState(false);
  const [sino, setSino] = useState(false);
  const sinoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) return router.push('/login');
    // cada conta fica na sua área; a API recusa o resto de qualquer forma
    const casa = u.role === 'OWNER' ? '/dashboard' : u.role === 'BARBER' ? '/barbeiro' : '/cliente';
    if (role !== 'Cliente' && !path.startsWith(casa)) return router.replace(casa);
    setUser(u);
  }, [router, role, path]);
  useEffect(() => { setMenu(false); setSino(false); setBusca(false); }, [path]);
  useEffect(() => { document.body.style.overflow = menu ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [menu]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setBusca(true); }
      if (e.key === 'Escape') { setMenu(false); setSino(false); }
    };
    const fora = (e: MouseEvent) => { if (!sinoRef.current?.contains(e.target as Node)) setSino(false); };
    document.addEventListener('keydown', k); document.addEventListener('mousedown', fora);
    return () => { document.removeEventListener('keydown', k); document.removeEventListener('mousedown', fora); };
  }, []);

  const sair = () => { logout(); indo(); router.push('/'); };
  const avisos: Record<string, number> = {}; alerts?.forEach((a) => { avisos[a.href] = (avisos[a.href] || 0) + 1; });
  const menuProps = { groups, path, avisos, nome: user?.name, foto: (user as any)?.avatarUrl, role, onSair: sair };
  const estreitar = () => { memoria = !estreito; setEstreito(memoria); try { localStorage.setItem('rc:menu', memoria ? 'estreito' : ''); } catch { /* só não fica lembrado */ } };

  return (
    <div className="flex min-h-screen" style={{ '--menu': estreito ? '92px' : '280px' } as React.CSSProperties}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">Saltar para o conteúdo</a>
      <aside className="sticky top-0 hidden h-screen w-[var(--menu)] shrink-0 transition-[width] duration-500 ease-expo lg:block"><MenuLateral id="fixo" {...menuProps} estreito={estreito} onEstreitar={estreitar} /></aside>

      <div className={`fixed inset-0 z-50 lg:hidden ${menu ? '' : 'invisible delay-300'} transition-[visibility]`} aria-hidden={!menu}>
        <div onClick={() => setMenu(false)} className={`absolute inset-0 bg-black/70 transition-opacity duration-300 ${menu ? 'opacity-100' : 'opacity-0'}`} />
        <aside className={`absolute inset-y-0 left-0 flex w-[330px] max-w-[88vw] flex-col transition-transform duration-[450ms] ease-expo ${menu ? '' : '-translate-x-full'}`}>
          <MenuLateral id="gaveta" {...menuProps} />
          <button type="button" onClick={() => setMenu(false)} aria-label="Fechar menu" className="icon-btn absolute right-4 top-[23px] !h-11 !w-11 !rounded-full"><Close size={15} /></button>
        </aside>
      </div>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[68px] items-center gap-2.5 border-b border-line bg-ink/95 px-4 sm:px-6 lg:h-[76px] lg:px-10">
          <button type="button" onClick={() => setMenu(true)} aria-label="Abrir menu" aria-expanded={menu} className="icon-btn lg:hidden"><Menu size={16} /></button>
          <Link href="/" aria-label="BSN Nolas, página inicial" className="flex items-center gap-2.5 whitespace-nowrap font-display text-[15px] font-semibold tracking-[.1em] lg:hidden"><Brasao size={48} /><span className="max-[430px]:hidden">BSN NOLAS</span></Link>
          <button type="button" onClick={() => setBusca(true)} className="hidden h-11 w-full max-w-sm items-center gap-3 rounded-xl border border-line px-4 text-sm text-muted transition-colors hover:border-gold/40 lg:flex">
            <Search size={13} /> {onSearch ? 'Procurar página ou cliente' : 'Procurar página'} <kbd className="ml-auto font-sans text-xs">Ctrl K</kbd>
          </button>
          <span className="flex-1" />
          <button type="button" onClick={() => setBusca(true)} aria-label="Procurar" className="icon-btn lg:hidden"><Search size={14} /></button>
          <Link href="/" className="link mr-2 hidden !text-cream/65 hover:!text-goldHi lg:inline-flex"><External size={12} /> Ver site</Link>
          {alerts && (
            <div ref={sinoRef} className="relative">
              <button type="button" onClick={() => setSino((v) => !v)} aria-expanded={sino} aria-label={alerts.length ? `${alerts.length} avisos` : 'Sem avisos'} className="icon-btn relative">
                <Bell size={15} />{alerts.length > 0 && <span className="num absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">{alerts.length}</span>}
              </button>
              {sino && (
                <div className="enter-pop absolute right-0 top-[52px] w-[300px] overflow-hidden rounded-2xl border border-line bg-cardHi shadow-float">
                  <p className="border-b border-line px-5 py-4 text-sm font-semibold">Avisos</p>
                  {alerts.length ? alerts.slice(0, 6).map((a, i) => <Link key={i} href={a.href} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm text-cream/80 transition-colors hover:bg-white/[.03] hover:text-goldHi">{a.t}<ChevronRight size={10} /></Link>)
                    : <p className="px-5 py-6 text-sm text-muted">Tudo em ordem. Não há avisos.</p>}
                </div>
              )}
            </div>
          )}
          <span className="lg:hidden"><Avatar name={user?.name} src={(user as any)?.avatarUrl} size={36} /></span>
        </header>
        <main id="conteudo" className={tabs ? 'pb-20 lg:pb-0' : ''}>{children}</main>
      </div>

      {tabs && (
        <nav aria-label="Atalhos" className="fixed inset-x-0 bottom-0 z-40 grid rounded-t-[24px] bg-gold px-1.5 pb-[env(safe-area-inset-bottom)] shadow-[0_-16px_34px_-12px_rgba(0,0,0,.85)] lg:hidden" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
          {tabs.map(({ t, href, Ic }) => { const on = path === href; return <Link key={href} href={href} aria-current={on ? 'page' : undefined} className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-ink focus-visible:!outline-offset-[-4px] focus-visible:!outline-ink"><span className={`grid h-8 w-14 place-items-center rounded-full transition-colors duration-300 ${on ? 'bg-ink text-goldHi' : ''}`}><Ic size={17} /></span>{t}</Link>; })}
        </nav>
      )}
      {busca && <Procurar paginas={groups.flatMap((g) => g.items)} extra={onSearch} onClose={() => setBusca(false)} />}
    </div>
  );
}

const simples = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function Procurar({ paginas, extra, onClose }: { paginas: NavItem[]; extra?: () => Promise<Resultado[]>; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState(''); const [i, setI] = useState(0);
  const [dados, setDados] = useState<Resultado[]>([]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { extra?.().then(setDados).catch(() => {}); }, []);
  const lista = useMemo(() => {
    const t = simples(q.trim());
    const p = paginas.filter((x) => simples(x.t).includes(t)).map((x) => ({ t: x.t, sub: 'Página', href: x.href }));
    return t ? [...p, ...dados.filter((x) => simples(`${x.t} ${x.sub}`).includes(t)).slice(0, 6)] : p;
  }, [q, dados, paginas]);
  const ir = (h?: string) => { if (h) { onClose(); if (new URL(h, location.href).href !== location.href) indo(); router.push(h); } };
  return (
    <Modal title="Procurar" onClose={onClose} width="max-w-lg">
      <label className="control"><Search size={14} className="text-gold" /><span className="sr-only">Procurar</span>
        <input data-autofocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder={extra ? 'Nome da página ou do cliente' : 'Nome da página'}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(n + 1, lista.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(n - 1, 0)); }
            if (e.key === 'Enter') { e.preventDefault(); ir(lista[i]?.href); }
          }} /></label>
      <div className="mt-3 max-h-[46vh] overflow-y-auto">
        {lista.map((x, n) => (
          <button key={x.href + x.t} type="button" onMouseEnter={() => setI(n)} onClick={() => ir(x.href)} className={`flex min-h-[44px] w-full items-center justify-between gap-4 rounded-lg px-3.5 text-left text-sm ${n === i ? 'bg-white/[.05] text-goldHi' : 'text-cream/80'}`}>
            <span className="truncate">{x.t}</span><span className="shrink-0 text-xs text-muted">{x.sub}</span>
          </button>
        ))}
        {!lista.length && <p className="px-3 py-8 text-center text-sm text-muted">Nada encontrado para «{q}».</p>}
      </div>
    </Modal>
  );
}
