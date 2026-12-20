# ♛ Royal Cut — Plataforma da Barbearia

Monorepo para **iOS, Android e Web**, com 4 experiências: Cliente, Barbeiro, Proprietário e Vitrine pública.

## Arquitetura (Caminho B — Híbrido)

| Camada | Tecnologia | Pasta |
|---|---|---|
| App móvel (Cliente + Barbeiro) | React Native · Expo · Expo Router · NativeWind | `mobile/` |
| Web (Dashboard do dono + Vitrine com SEO) | Next.js 14 (App Router) · Tailwind | `web/` |
| Backend / API | NestJS · JWT | `backend/` |
| Base de dados | MySQL · Prisma | `backend/prisma/` |
| Tipos partilhados | TypeScript | `packages/types/` |

Mobile e Web consomem **a mesma API NestJS** e partilham os **mesmos tipos** (`@royal-cut/types`).

## Estrutura

```
Nolas Barbearia/
├── package.json            # npm workspaces (raiz)
├── packages/types/         # contrato partilhado (enums, interfaces, DTOs)
├── backend/                # NestJS + Prisma + MySQL + JWT
│   ├── prisma/schema.prisma
│   └── src/{auth,users,services,bookings,prisma}
├── mobile/                 # Expo (iOS/Android/Web)
│   └── app/{(auth),(client),(barber),(owner),(public)}
└── web/                    # Next.js (vitrine + dashboard)
    └── app/{page,dashboard}
```

## Como arrancar

### 1) Instalar dependências (uma vez, na raiz)
```bash
npm install
```

### 2) Base de dados + backend
```bash
cd backend
cp .env.example .env          # configure o DATABASE_URL (MySQL)
npx prisma migrate dev --name init
npx prisma db seed            # dados de exemplo (serviços, barbeiros)
npm run start:dev             # API em http://localhost:3333/api
```
Login de teste: **admin@royalcut.mz / 123456** (Proprietário)

### 3) Web (vitrine + dashboard)
```bash
cd web
cp .env.example .env
npm run dev                   # http://localhost:3000  ·  /dashboard
```

### 4) App móvel
```bash
cd mobile
npm run start                 # abre Expo (QR code)
# npm run android | npm run ios | npm run web
```
> Em emulador Android a API é `http://10.0.2.2:3333`. Em dispositivo físico, defina `EXPO_PUBLIC_API_URL` com o IP do seu PC.

## O que já está incluído
- Autenticação JWT (registo/login por email ou telefone) com redireccionamento por perfil.
- Modelos Prisma: User, Barber, Service, Booking, Commission.
- API: `/auth`, `/users`, `/services` (públicos + geridos), `/bookings`.
- Ecrãs Expo para os 4 perfis + vitrine, na identidade Royal Cut (preto + dourado).
- Web: landing com SEO + dashboard do proprietário com KPIs e gráficos.

## Próximos passos sugeridos
1. Ligar os ecrãs à API real (hoje alguns usam dados de exemplo).
2. Upload de fotos da galeria via Cloudinary.
3. Notificações (Expo Notifications) para confirmação de marcações.
4. Regras de disponibilidade por barbeiro (evitar sobreposição de horários).
