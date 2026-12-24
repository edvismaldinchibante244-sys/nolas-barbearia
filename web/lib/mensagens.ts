import { dataCurta, DIAS, mt } from './format';
import type { Cartaz } from './cartaz';
import { agrupar, nomeNoGrupo } from './grupos';
import { precoDe } from './promocoes';

/* Textos que saem pelo WhatsApp. *negrito*, _itálico_ e ~riscado~ são as marcas do próprio WhatsApp. */
type Casa = { name?: string; phone?: string | null; whatsapp?: string | null; address?: string | null; city?: string | null } | null | undefined;
const CABECA = '*BSN NOLAS*\n_Barbearia & Salão_';
const ponto = (t: string) => (/[.!?…]$/.test(t) ? t : `${t}.`);
const juntar = (blocos: (string | false | null | undefined | (string | false | null | undefined)[])[]) => blocos.map((b) => (Array.isArray(b) ? b.filter(Boolean).join('\n') : b)).filter(Boolean).join('\n\n');

/** O endereço do site; null em casa (localhost), onde não abre a mais ninguém. */
export const sitePublico = () => (typeof window === 'undefined' || /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname) ? null : location.origin);
/** Número para wa.me: só algarismos e com o indicativo de Moçambique se faltar. */
export const numeroWa = (tel?: string | null) => (tel || '').replace(/\D/g, '').replace(/^(8\d{8})$/, '258$1');
export const linkWa = (texto: string, tel?: string | null) => `https://wa.me/${numeroWa(tel)}?text=${encodeURIComponent(texto)}`;
export const contactoDe = (c: Casa) => c?.whatsapp || c?.phone || '';
export const moradaDe = (c: Casa) => [c?.address, c?.city].filter(Boolean).join(', ');
const comoMarcar = (c: Casa, caminho: string) => { const s = sitePublico(), t = contactoDe(c); return s ? `*Marque a sua hora:*\n${s}${caminho}` : t ? `*Marque a sua hora:*\n${t}` : 'Responda a esta mensagem para marcar.'; };

/** Preço antes e depois, em cada serviço da promoção. */
export const precosDe = (p: any, servicos: any[] | null | undefined) => (p.services || []).map((x: any) => servicos?.find((s) => s.id === x.id) || x).filter((s: any) => s.priceMt)
  .map((s: any) => ({ nome: s.name as string, antes: s.priceMt as number, agora: precoDe(s, [{ ...p, active: true, services: [{ id: s.id }], validUntil: null, vipOnly: false }]).preco }));

export function msgPromocao(p: any, servicos: any[] | null | undefined, casa: Casa) {
  const precos = precosDe(p, servicos); const jaDiz = p.title.includes(`${p.discountPct}%`);
  return juntar([CABECA, [`*${p.title.trim()}*`, p.description?.trim() && ponto(p.description.trim())], !jaDiz && !!p.discountPct && `*${p.discountPct}% de desconto*`,
    [...precos.slice(0, 5).map((x: any) => `${x.nome}: ~${mt(x.antes)}~ *${mt(x.agora)}*`), precos.length > 5 && `E em mais ${precos.length - 5} serviços.`],
    [p.vipOnly && 'Só para clientes VIP.', p.validUntil && `Válida até ${dataCurta(p.validUntil)}.`], comoMarcar(casa, '/cliente/marcar'), moradaDe(casa)]);
}
export const msgConvite = (nome: string, especialidade: string | undefined, casa: Casa, caminho: string) =>
  juntar([CABECA, ['Olá! Já pode marcar a sua hora comigo.', especialidade && `*${nome}*, ${especialidade.charAt(0).toLowerCase()}${especialidade.slice(1)}`], comoMarcar(casa, caminho), moradaDe(casa)]);
export const msgAcesso = (a: { nome: string; email: string; senha: string }) =>
  juntar([CABECA, `Olá, ${a.nome.split(' ')[0]}. A sua conta está criada.`, [sitePublico() && `Entrar: ${sitePublico()}/login`, `Email: ${a.email}`, `Senha: *${a.senha}*`], 'Mude a senha depois de entrar e não a partilhe com ninguém.']);
export const msgCliente = (nome: string, proxima?: any) =>
  juntar([`Olá, ${nome.split(' ')[0]}. Daqui fala a *BSN Nolas*, Barbearia & Salão.`, proxima && [`A sua próxima marcação:`, `*${dataCurta(proxima.date)}, às ${proxima.time}*`, proxima.service?.name]]);

/** O que se partilha: o cartaz, que diz tudo sozinho, e o mesmo em texto. */
export type Partilha = { titulo: string; mensagem: string; cartaz: Cartaz; ficheiro: string };
const rodapeDe = (c: Casa): [string, string] => (contactoDe(c) ? ['Marque a sua hora', contactoDe(c)] : ['Marque a sua hora', 'na BSN Nolas']);
const cantoDe = (c: Casa) => (moradaDe(c) ? `Onde estamos\n${moradaDe(c)}` : undefined);

export function partilhaPromocao(p: any, servicos: any[] | null | undefined, casa: Casa): Partilha {
  const pr = precosDe(p, servicos); const um = pr.length === 1 ? pr[0] : null; const [, tel] = rodapeDe(casa); const morada = moradaDe(casa);
  return { titulo: 'Partilhar promoção', mensagem: msgPromocao(p, servicos, casa), ficheiro: 'promocao-bsn-nolas', cartaz: {
    numero: p.discountPct ? `${p.discountPct}%` : undefined, legenda: 'de desconto', titulo: p.title.trim(), texto: um ? um.nome : p.description?.trim() || undefined, foto: p.imageUrl || (um && servicos?.find((s) => s.name === um.nome)?.imageUrl) || null,
    selo: p.vipOnly || /clientes vip/i.test(p.description || '') ? 'Só para clientes VIP' : undefined, antes: um ? mt(um.antes) : undefined, agora: um ? mt(um.agora) : undefined,
    rodape: [p.validUntil && morada ? morada : 'Marque a sua hora', tel], canto: p.validUntil ? `Válida até\n${dataCurta(p.validUntil)}` : cantoDe(casa) } };
}
export function partilhaTabela(servicos: any[], casa: Casa): Partilha {
  const g = agrupar(servicos).map(([titulo, l]) => ({ titulo, linhas: l.map((s: any) => [nomeNoGrupo(s.name), mt(s.priceMt)] as [string, string]) }));
  return { titulo: 'Tabela de preços', ficheiro: 'precos-bsn-nolas', mensagem: juntar([CABECA, '*Tabela de preços*', ...g.map((x) => [`*${x.titulo}*`, ...x.linhas.map(([a, b]) => `${a}: ${b}`)]), comoMarcar(casa, '/cliente/marcar'), moradaDe(casa)]),
    cartaz: { titulo: 'Tabela de preços', grupos: g.length > 1 ? g : [{ linhas: g[0]?.linhas || [] }], rodape: rodapeDe(casa), canto: cantoDe(casa) } };
}
/** «Segunda a sexta» em vez de cinco linhas iguais. */
export function horarioCurto(h: any): [string, string][] {
  const l: { de: string; ate: string; v: string }[] = [];
  for (const [k, nome] of DIAS) { const d = h?.[k], v = d?.open ? `${d.from} às ${d.to}` : 'Encerrado'; const u = l.at(-1); if (u && u.v === v) u.ate = nome; else l.push({ de: nome, ate: nome, v }); }
  return l.map((x) => [x.de === x.ate ? x.de : `${x.de} a ${x.ate.toLowerCase()}`, x.v]);
}
export function partilhaHorario(casa: any): Partilha {
  const l = horarioCurto(casa?.openingHours);
  return { titulo: 'Horário', ficheiro: 'horario-bsn-nolas', mensagem: juntar([CABECA, '*Estamos abertos*', l.map(([a, b]) => `${a}: *${b}*`), comoMarcar(casa, '/cliente/marcar'), moradaDe(casa)]), cartaz: { titulo: 'Estamos abertos', grupos: [{ linhas: l }], rodape: rodapeDe(casa), canto: cantoDe(casa) } };
}
export const partilhaMarcar = (casa: Casa): Partilha => ({ titulo: 'Marque a sua hora', ficheiro: 'marque-bsn-nolas', mensagem: juntar([CABECA, ['Estilo, confiança e elegância.', 'Escolha o serviço, o barbeiro e a hora. Sem filas.'], comoMarcar(casa, '/cliente/marcar'), moradaDe(casa)]),
  cartaz: { titulo: 'A sua hora está à espera', texto: 'Escolha o serviço, o barbeiro e a hora. Sem filas.', foto: '/images/abertura.webp', rodape: rodapeDe(casa), canto: cantoDe(casa) } });
export const partilhaAviso = (titulo: string, texto: string, casa: Casa): Partilha => ({ titulo: 'Partilhar aviso', ficheiro: 'aviso-bsn-nolas', mensagem: juntar([CABECA, [`*${titulo.trim()}*`, texto.trim() && ponto(texto.trim())], contactoDe(casa) && `Dúvidas? ${contactoDe(casa)}`, moradaDe(casa)]),
  cartaz: { titulo: titulo.trim(), texto: texto.trim() || undefined, rodape: contactoDe(casa) ? ['Fale connosco', contactoDe(casa)] : ['BSN Nolas', 'Barbearia & Salão'], canto: cantoDe(casa) } });
