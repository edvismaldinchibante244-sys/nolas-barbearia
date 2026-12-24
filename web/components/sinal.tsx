'use client';
import { useEffect } from 'react';
import { chegou, indo } from '../lib/sinal';

/** Liga a barra a todas as ligações do site e entrega o clique que tenha chegado cedo demais. */
export function Sinal() {
  useEffect(() => {
    const w = window as any;
    // os formulários podem acordar depois do resto da página: só está pronta quando o React já segura todos os campos e botões
    const acordado = (el: Element) => Object.keys(el).some((k) => k.startsWith('__reactProps'));
    const desde = Date.now(); let pronta: ReturnType<typeof setTimeout>;
    const ver = () => {
      if (Date.now() - desde < 8000 && ![...document.querySelectorAll('input,textarea,button')].every(acordado)) { pronta = setTimeout(ver, 20); return; }
      const b: HTMLElement | undefined = w.__clique; w.__clique = undefined;
      // o que foi escrito antes de a página estar pronta também conta (o preenchimento automático não avisa: lê-se do campo)
      const escritos: Map<HTMLInputElement, string> = w.__escritos || new Map();
      for (const i of document.querySelectorAll<HTMLInputElement>('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea')) if (!escritos.has(i) && i.value && i.value !== i.getAttribute('value')) escritos.set(i, i.value);
      // um de cada vez, repondo o valor: ao avisar o primeiro campo, a página redesenha-se e limparia os outros
      for (const [i, v] of escritos) { if (!i.isConnected || i.matches('[type=checkbox],[type=radio],[type=file],select')) continue; i.value = v; (i as any)._valueTracker?.setValue(v ? '' : ' '); i.dispatchEvent(new Event('input', { bubbles: true })); }
      w.__pronta = true; w.__escritos = undefined;
      if (b) { chegou(); setTimeout(() => { if (b.isConnected) b.click(); }, 0); }
    };
    pronta = setTimeout(ver, 0);
    const clique = (e: MouseEvent) => {
      const a = (e.target as Element)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.origin !== location.origin) return;
      if (a.pathname + a.search !== location.pathname + location.search) indo(a);
    };
    document.addEventListener('click', clique, true); window.addEventListener('pageshow', chegou);
    return () => { clearTimeout(pronta); document.removeEventListener('click', clique, true); window.removeEventListener('pageshow', chegou); };
  }, []);
  return null;
}
