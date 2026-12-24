export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** A folha de todos os emails da casa: fundo preto, cartão e ouro. `corpo` já vem em HTML; tudo o resto é texto. */
export function folha(o: { casa: string; nome: string; titulo?: string; corpo: string; rodape: string }) {
  return `<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"></head><body style="margin:0;background:#080809;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#F3EFE7">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#121214;border:1px solid #242428;border-radius:16px"><tr><td style="padding:36px 32px">
<p style="margin:0 0 28px;font-family:Georgia,serif;font-size:20px;letter-spacing:3px;color:#D3AC5B">${esc(o.casa.toUpperCase())}</p>
${o.titulo ? `<h1 style="margin:0 0 18px;font-family:Georgia,serif;font-size:30px;line-height:1.15;font-weight:normal;color:#F3EFE7">${esc(o.titulo)}</h1>\n` : ''}<p style="margin:0 0 14px;font-size:16px">Olá, ${esc(o.nome.trim().split(/\s+/)[0])}.</p>
${o.corpo}
<p style="margin:0;font-size:13px;line-height:1.6;color:#98948C">${esc(o.rodape)}</p>
</td></tr></table></td></tr></table></body></html>`;
}
export const paragrafo = (t: string) => `<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#C9C4BA">${esc(t)}</p>`;
