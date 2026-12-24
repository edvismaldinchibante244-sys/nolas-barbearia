import { mt } from '../lib/format';

/** O preço a pagar e, havendo desconto, o preço normal riscado ao lado. */
export function Preco({ preco, cheio, className = '', emCima = false }: { preco: number; cheio: number; className?: string; /** o preço normal por cima, onde os dois não cabem lado a lado */ emCima?: boolean }) {
  return <span className={className}>{preco < cheio && <><s className={`${emCima ? 'mb-[.3em] block w-max text-[.5em]' : 'mr-[.5em] text-[.62em]'} font-medium opacity-65`}><span className="sr-only">Preço normal </span>{mt(cheio)}</s><span className="sr-only">, com desconto </span></>}{mt(preco)}</span>;
}
