// Contrato partilhado entre backend (NestJS), app (Expo) e web (Next.js).

export enum Role {
  CLIENT = 'CLIENT',
  BARBER = 'BARBER',
  OWNER = 'OWNER',
}

export enum BookingStatus {
  PENDING = 'PENDING',       // Pendente
  CONFIRMED = 'CONFIRMED',   // Confirmado
  IN_PROGRESS = 'IN_PROGRESS', // Em Atendimento
  DONE = 'DONE',             // Concluído
  CANCELLED = 'CANCELLED',   // Cancelado
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  avatarUrl?: string | null;
  isVip?: boolean;
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;        // "Corte Clássico"
  description: string; // "Corte moderno e elegante"
  priceMt: number;     // preço em Meticais (MT)
  durationMin: number;
  category?: string;   // grupo da tabela de preços
  imageUrl?: string | null;
  active: boolean;
}

export interface Barber {
  id: string;
  userId: string;
  name: string;
  title: string;       // "Especialista em Cortes"
  avatarUrl?: string | null;
  rating?: number;     // 0..5
}

export interface Booking {
  id: string;
  clientId: string;
  barberId: string;
  serviceId: string;
  date: string;        // ISO
  time: string;        // "15:00"
  status: BookingStatus;
  /** preço combinado ao marcar; vazio nas marcações antigas */
  priceMt?: number | null; discountPct?: number; promotionTitle?: string | null;
  createdAt: string;
}

export interface Commission {
  id: string;
  barberId: string;
  bookingId: string;
  amountMt: number;
  paid: boolean;
}

// ---- DTOs de autenticação ----
export interface LoginDto {
  identifier: string; // email ou telefone
  password: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

// ===== Domínios adicionais =====
export enum PaymentMethod { CASH = 'CASH', MPESA = 'MPESA', EMOLA = 'EMOLA', CARD = 'CARD' }

export interface Product {
  id: string; name: string; category: string; quantity: number;
  costMt: number; priceMt: number; imageUrl?: string | null;
  trackStock: boolean; active: boolean;
}
export interface Promotion {
  id: string; title: string; description?: string | null;
  discountPct: number; validUntil?: string | null; imageUrl?: string | null; active: boolean;
  vipOnly?: boolean; services?: { id: string; name: string }[];
}
export interface Payment {
  id: string; bookingId?: string | null; clientId?: string | null; serviceId?: string | null;
  amountMt: number; method: PaymentMethod; createdAt: string;
}
export interface Expense { id: string; description: string; category: string; amountMt: number; date: string; }
export interface GalleryPhoto { id: string; url: string; caption?: string | null; createdAt: string; }
export interface Review { id: string; clientId: string; barberId?: string | null; rating: number; comment?: string | null; createdAt: string; }

export interface DashboardStats {
  clients: number; barbers: number; services: number; bookings: number;
  revenueMt: number; expensesMt: number; commissionsMt: number; profitMt: number;
  productsInStock: number;
}
