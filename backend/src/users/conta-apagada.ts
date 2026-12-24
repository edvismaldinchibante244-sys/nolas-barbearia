/** Uma conta apagada fica sem dados pessoais e com um email neste domínio, que por norma nunca existe na internet. */
export const DOMINIO_APAGADO = '@conta-apagada.invalid';
export const NOME_APAGADO = 'Cliente apagado';
export const contaApagada = (email: string) => email.endsWith(DOMINIO_APAGADO);
