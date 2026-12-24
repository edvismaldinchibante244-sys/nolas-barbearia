/** Trabalho de linha dourado, como nas notas e nos mostradores de relógio. Decorativo. */
export function Guilhoche({ cx = 330, cy = 70, rx = 150, ry = 58, n = 40, opacity = 0.34, viewBox = '0 0 400 252', className = '', texto }: { cx?: number; cy?: number; rx?: number; ry?: number; n?: number; opacity?: number; viewBox?: string; className?: string; /** iniciais ao centro do desenho */ texto?: string }) {
  return (
    <svg aria-hidden viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 h-full w-full text-gold ${className}`}>
      <g fill="none" stroke="currentColor" strokeWidth=".45" opacity={opacity} style={{ transformOrigin: `${cx}px ${cy}px` }} className="transition-transform duration-[2400ms] ease-expo group-hover:rotate-[14deg]">
        {Array.from({ length: n }, (_, i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${(i * 180) / n} ${cx} ${cy})`} />)}
      </g>
      {texto && <text x={cx} y={cy} dy=".35em" textAnchor="middle" fontSize={ry * 1.05} className="fill-goldHi font-display">{texto}</text>}
    </svg>
  );
}
