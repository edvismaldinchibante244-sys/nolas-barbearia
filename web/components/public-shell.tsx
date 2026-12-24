'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { getUser } from '../lib/auth';
import { Guilhoche } from './guilhoche';
import { MenuTopo } from './menu-topo';
import { Logo } from './logo';
import { Arrow, Close, Login, Menu } from './icons';

export function PublicShell({ children, links }: { children: React.ReactNode; links: [string, string][] }) {
  const [open, setOpen] = useState(false); const [desceu, setDesceu] = useState(false);
  const [conta, setConta] = useState('/login'); // quem já entrou volta à sua área
  useEffect(() => { const r = getUser()?.role; if (r) setConta(r === 'OWNER' ? '/dashboard' : r === 'BARBER' ? '/barbeiro' : '/cliente'); }, []);
  // que parte da página está à vista; enquanto se vai para um item tocado, a barra não salta pelos do caminho
  const [parte, setParte] = useState(''); const viagem = useRef<ReturnType<typeof setTimeout>>();
  const irPara = (h: string) => { setParte(h); clearTimeout(viagem.current); viagem.current = setTimeout(() => { viagem.current = undefined; }, 1600); };
  useEffect(() => {
    const ver = () => {
      setDesceu(window.scrollY > 24); if (viagem.current) return;
      const linha = window.innerHeight * 0.4; let id = '';
      document.querySelectorAll<HTMLElement>('main > section[id]').forEach((x) => { if (x.getBoundingClientRect().top <= linha) id = x.id; });
      setParte(id ? `#${id}` : '');
    };
    const fim = () => { clearTimeout(viagem.current); viagem.current = undefined; ver(); };
    ver(); window.addEventListener('scroll', ver, { passive: true }); window.addEventListener('scrollend', fim);
    return () => { window.removeEventListener('scroll', ver); window.removeEventListener('scrollend', fim); clearTimeout(viagem.current); };
  }, []);
  const ativo = links.some(([, h]) => h === parte) ? parte : '';
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k); return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', k); };
  }, [open]);
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${desceu || open ? 'border-line bg-ink' : 'border-transparent bg-gradient-to-b from-ink/85 to-transparent bg-clip-padding'}`}>
        <div className="mx-auto flex h-[76px] max-w-[1360px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <Link href="/#inicio" onClick={() => setOpen(false)} aria-label="BSN Nolas, início"><Logo size="sm" claro /></Link>
          <MenuTopo id="site" atual="location" ativo={ativo} itens={links} onIr={irPara} className="hidden xl:flex" />
          <div className="flex items-center gap-2.5"><Link href={conta} className="hidden whitespace-nowrap px-3 text-sm text-cream/75 transition-colors hover:text-goldHi sm:block">{conta === '/login' ? 'Entrar' : 'A minha área'}</Link>
            <Link href="/cliente/marcar" className="btn-gold !hidden sm:!inline-flex">Marcar agora</Link>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} className="icon-btn !h-11 !w-11 bg-ink/60 xl:hidden">{open ? <Close size={16} /> : <Menu size={16} />}</button></div>
        </div>
      </header>
      {open && <nav aria-label="Menu" className="enter-fade fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink pt-[76px] xl:hidden">
        <div className="relative isolate flex flex-1 flex-col overflow-hidden rounded-t-[34px] bg-[linear-gradient(170deg,#E3C27A_0%,#D3AC5B_30%,#C99F4C_100%)] pb-[max(24px,env(safe-area-inset-bottom))] pl-5 pt-8 text-ink sm:pl-8">
          <Guilhoche className="-z-10 !text-ink" cx={330} cy={520} rx={250} ry={104} n={56} viewBox="0 0 400 760" opacity={0.24} />
          {links.map(([t, h], i) => { const on = ativo === h; return <a key={h} href={h} aria-current={on ? 'location' : undefined} onClick={() => { setOpen(false); irPara(h); }} style={{ animationDelay: `${i * 55}ms` }} className={`display enter flex min-h-[68px] items-center justify-between rounded-l-[26px] pr-7 text-[2.5rem] font-medium leading-none focus-visible:!outline-ink ${on ? 'bg-ink pl-5 text-goldHi' : ''}`}>{t}<Arrow size={16} /></a>; })}
          <div className="mt-auto grid grid-cols-2 gap-3 pr-5 pt-10 sm:pr-8"><Link href={conta} className="inline-flex min-h-[58px] items-center justify-center gap-3 rounded-2xl border-2 border-ink font-semibold focus-visible:!outline-ink"><Login size={14} /> {conta === '/login' ? 'Entrar' : 'A minha área'}</Link><Link href="/cliente/marcar" className="inline-flex min-h-[58px] items-center justify-center gap-3 rounded-2xl bg-ink font-semibold text-goldHi focus-visible:!outline-ink">Marcar <Arrow size={12} /></Link></div>
        </div>
      </nav>}
      {children}
    </>
  );
}
