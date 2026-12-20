'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Logo } from './logo';
import { Home, Scissors, ImageIc, Users, Gift, Info, Phone, Arrow, Search, Whatsapp, Instagram, Tiktok, Youtube, User as UserIc } from './icons';

const MENU = [
  { t: 'Início', href: '#inicio', Ic: Home },
  { t: 'Serviços', href: '#servicos', Ic: Scissors },
  { t: 'Galeria', href: '#galeria', Ic: ImageIc },
  { t: 'Barbeiros', href: '#barbeiros', Ic: Users },
  { t: 'Promoções', href: '#promocoes', Ic: Gift },
  { t: 'Sobre Nós', href: '#sobre', Ic: Info },
  { t: 'Contactos', href: '#contactos', Ic: Phone },
];

const REDES = [
  { Ic: Whatsapp, href: 'https://wa.me/258840000000', t: 'WhatsApp' },
  { Ic: Instagram, href: '#', t: 'Instagram' },
  { Ic: Tiktok, href: '#', t: 'TikTok' },
  { Ic: Youtube, href: '#', t: 'YouTube' },
];

export function PublicShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [ativo, setAtivo] = useState('#inicio');

  const Nav = (
    <>
      <div className="py-6"><Logo /></div>
      <nav className="flex flex-col gap-1 mt-2">
        {MENU.map((m) => {
          const on = ativo === m.href;
          return (
            <a key={m.t} href={m.href} onClick={() => { setAtivo(m.href); setOpen(false); }}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm transition-all duration-300 border ${on ? 'bg-gold/10 text-goldHi border-gold/25' : 'text-cream/55 hover:text-cream hover:bg-white/5 border-transparent'}`}>
              <m.Ic size={18} /> {m.t}
            </a>
          );
        })}
      </nav>

      <Link href="/cliente/marcar" className="btn-gold mt-7 inline-flex items-center justify-center gap-2 text-sm">
        Marcar Agora <Arrow size={16} />
      </Link>

      <div className="mt-auto pt-8">
        <div className="flex items-center gap-3">
          {REDES.map((r) => (
            <a key={r.t} href={r.href} target="_blank" rel="noreferrer" aria-label={r.t}
              className="w-9 h-9 rounded-xl border border-line grid place-items-center text-cream/50 hover:text-gold hover:border-gold/40 transition">
              <r.Ic size={16} />
            </a>
          ))}
        </div>
        <div className="text-[10px] text-cream/25 mt-4">© {new Date().getFullYear()} Royal Cut · Beira</div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex">
      {/* barra lateral — computador */}
      <aside className="w-[232px] shrink-0 border-r border-line/60 bg-panel/40 px-5 pb-6 hidden lg:flex flex-col sticky top-0 h-screen">
        {Nav}
      </aside>

      {/* gaveta — telemóvel */}
      <div className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
        <aside className={`absolute left-0 top-0 h-full w-[260px] max-w-[85vw] bg-panel border-r border-line px-5 pb-6 flex flex-col overflow-y-auto transition-transform duration-[400ms] ease-[cubic-bezier(.16,1,.3,1)] ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          {Nav}
        </aside>
      </div>

      <div className="flex-1 min-w-0">
        {/* barra superior */}
        <div className="sticky top-0 z-40 flex items-center gap-3 px-5 sm:px-8 py-4 bg-ink/70 backdrop-blur-xl border-b border-line/40">
          <button onClick={() => setOpen(true)} aria-label="Abrir menu"
            className="lg:hidden w-9 h-9 rounded-xl border border-line grid place-items-center text-cream/80 hover:border-gold/50 hover:text-gold transition">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <div className="lg:hidden flex items-center gap-2 scale-90 origin-left"><Logo size="sm" /></div>
          <div className="flex-1" />
          <button aria-label="Pesquisar" className="w-9 h-9 rounded-xl grid place-items-center text-cream/60 hover:text-gold transition">
            <Search size={18} />
          </button>
          <Link href="/login" className="btn-ghost !py-2.5 !px-4 text-[13px] inline-flex items-center gap-2">
            <UserIc size={16} /> <span className="hidden sm:inline">Entrar / Registar</span><span className="sm:hidden">Entrar</span>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
