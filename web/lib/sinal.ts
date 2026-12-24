/* A barra de ouro no topo: diz que o clique foi recebido e que a página seguinte está a abrir. */
let relogio: ReturnType<typeof setInterval> | undefined; let limpar = () => {};
const raiz = () => document.documentElement;

/** Começa a barra; para sozinha quando o endereço muda. `quem` é o botão ou a ligação tocada. */
export function indo(quem?: Element | null) {
  if (typeof window === 'undefined') return; chegou();
  const antes = location.href, desde = Date.now(); raiz().setAttribute('data-indo', ''); quem?.setAttribute('data-espera', ''); limpar = () => quem?.removeAttribute('data-espera');
  relogio = setInterval(() => { if (location.href !== antes || Date.now() - desde > 25_000) chegou(); }, 80);
}
export function chegou() { clearInterval(relogio); limpar(); limpar = () => {}; raiz().removeAttribute('data-indo'); }

/**
 * Corre antes de tudo o resto. Enquanto a página ainda não está pronta, um clique num botão perdia-se:
 * aqui fica guardado, a barra acende, e o clique é dado assim que a página puder responder.
 * O que se escreve nos campos também fica guardado.
 */
export const ANTES_DE_PRONTA = `(function(){var d=document,r=d.documentElement;function g(e){if(window.__pronta)return;var t=e.target,b=t&&t.closest&&t.closest('button,[role=button]');if(e.type==='submit')b=e.submitter||(t.querySelector&&t.querySelector('button:not([type=button])'));if(!b||b.disabled)return;e.preventDefault();e.stopImmediatePropagation();window.__clique=b;r.setAttribute('data-indo','')}window.__escritos=new Map();d.addEventListener('input',function(e){if(!window.__pronta&&e.isTrusted!==false)window.__escritos.set(e.target,e.target.value)},true);d.addEventListener('click',g,true);d.addEventListener('submit',g,true)})()`;
