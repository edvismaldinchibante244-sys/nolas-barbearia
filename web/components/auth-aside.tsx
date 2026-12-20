import { Crown, Razor, Diamond } from './icons';
export function AuthAside({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden frame surface">
      <div className="absolute -right-20 -top-20 w-80 h-80 bg-gold/10 blur-3xl rounded-full" />
      <div className="flex items-center gap-2 relative"><Crown size={28} className="text-gold" />
        <span className="font-display font-bold tracking-[.18em] gold-text text-lg">ROYAL CUT</span></div>
      <div className="relative">
        <Razor size={56} className="text-gold/70" />
        <h2 className="font-display text-4xl mt-6 leading-tight">{title}</h2>
        <p className="text-cream/55 mt-3 max-w-xs">{subtitle}</p>
      </div>
      <div className="divider relative"><Diamond className="text-gold" /></div>
    </div>
  );
}
