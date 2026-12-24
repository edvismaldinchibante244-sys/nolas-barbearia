import { Brasao } from './logo';

/** Talão de papel: a conta da casa, como sai da caixa. */
export function Talao({ titulo, children, className = '' }: { titulo: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`drop-shadow-[0_30px_45px_rgba(0,0,0,.7)] ${className}`}>
      <div className="talao px-7 pb-12 pt-11 sm:px-9">
        <div className="flex flex-col items-center text-center"><Brasao size={118} alt="BSN Nolas Barbearia e Salão" /><h2 className="mt-3 text-sm">{titulo}</h2></div>
        <div className="mt-6 border-t-2 border-dashed border-ink/35 pt-5">{children}</div>
      </div>
    </div>
  );
}
export function LinhaTalao({ t, v, forte, sub }: { t: string; v: string; forte?: boolean; sub?: boolean }) {
  return <div className={`flex items-baseline gap-2 ${sub ? 'py-1 pl-4 text-[13px] text-ink/75' : `py-1.5 ${forte ? 'text-[17px] font-bold' : 'text-[15px]'}`}`}><dt className="min-w-0 break-words">{t}</dt><span aria-hidden className="min-w-3 flex-1 border-b border-dotted border-ink/45" /><dd className="num whitespace-nowrap">{v}</dd></div>;
}
