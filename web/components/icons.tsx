type P = { size?: number; className?: string };
const s = (size = 20) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export const Crown = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M3 7l4 4 5-7 5 7 4-4-2 12H5L3 7z" /><path d="M5 20h14" /></svg>
);
export const Scissors = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><circle cx="6" cy="6" r="2.5" /><circle cx="6" cy="18" r="2.5" /><path d="M8 8l12 8M8 16L20 8" /></svg>
);
export const Cog = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></svg>
);
export const Report = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 17v-4M12 17V9M16 17v-6" /></svg>
);
export const Pencil = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M14 6l4 4" /></svg>
);
export const Plus = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const Close = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const Razor = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M4 4l9 9" /><path d="M13 13l6 6a2 2 0 01-3 3l-6-6" /><rect x="2" y="2" width="4" height="4" rx="1" /></svg>
);
export const Calendar = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="3" y="4.5" width="18" height="16" rx="2.5" /><path d="M3 9h18M8 2.5v4M16 2.5v4" /></svg>
);
export const Clock = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const Star = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.2l5.9-.9L12 3z" /></svg>
);
export const User = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20a7.5 7.5 0 0115 0" /></svg>
);
export const Mail = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M4 7l8 6 8-6" /></svg>
);
export const Phone = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M5 3h4l2 5-3 2a12 12 0 006 6l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z" /></svg>
);
export const Lock = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="4.5" y="10" width="15" height="10" rx="2.5" /><path d="M8 10V7a4 4 0 018 0v3" /></svg>
);
export const Arrow = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Chart = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
);
export const Wallet = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10h18M17 14h.01" /></svg>
);
export const Users = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0112 0" /><path d="M16 5.5a3 3 0 010 5.5M21 20a6 6 0 00-5-5.9" /></svg>
);
export const Box = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></svg>
);
export const Logout = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3" /><path d="M10 12H3m0 0l4-4m-4 4l4 4" /></svg>
);
export const Diamond = ({ size = 14, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M12 3l9 9-9 9-9-9 9-9z" /></svg>
);

export const Home = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M3 10.5L12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /><path d="M9.5 20v-6h5v6" /></svg>
);
export const ImageIc = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="3" y="4.5" width="18" height="15" rx="2.5" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M21 16l-5-5-5 5-2.5-2.5L3 18" /></svg>
);
export const Gift = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="3" y="8.5" width="18" height="12" rx="2" /><path d="M3 12.5h18M12 8.5V20.5" /><path d="M12 8.5S10.5 4 8 4a2.2 2.2 0 000 4.5zM12 8.5S13.5 4 16 4a2.2 2.2 0 010 4.5z" /></svg>
);
export const Info = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.6v.4" /></svg>
);
export const Play = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M8.5 6.5l9 5.5-9 5.5V6.5z" /></svg>
);
export const Search = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
);
export const Whatsapp = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M3.5 20.5l1.3-4.2A8 8 0 1112 20a8 8 0 01-4.2-1.2L3.5 20.5z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5" /></svg>
);
export const Instagram = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="3.6" /><circle cx="17" cy="7" r=".6" fill="currentColor" /></svg>
);
export const Tiktok = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><path d="M14 4v9.5a3.5 3.5 0 11-3-3.47" /><path d="M14 6.5c.8 1.6 2.3 2.6 4.2 2.7" /></svg>
);
export const Youtube = ({ size = 20, className = '' }: P) => (
  <svg {...s(size)} className={className}><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10.5 9.5l5 2.5-5 2.5v-5z" /></svg>
);
