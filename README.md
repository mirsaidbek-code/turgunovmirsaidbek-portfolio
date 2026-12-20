# Mirsaidbek Turgunov — Full-Stack Portfolio & Admin Panel

Next.js 15 (App Router) + NestJS + Prisma + Supabase (PostgreSQL & Storage) asosida qurilgan 3 tilli (`UZ`, `RU`, `EN`), 2 mavzuli (`Dark` / `Light`, CSS Variables) shaxsiy portfolio va to‘liq dinamik Admin Panel (`/admin`).

## Deploy (0$ Free Tier)

### 1. Frontend — Vercel (`apps/web`)
1. Vercel’da ushbu GitHub repozitoriyni import qiling (`vercel.json` avtomatik o‘qiladi — Root Directory ni o‘zgartirish shart emas).
2. **Environment Variables** bo‘limiga qo‘shing:
   - `NEXT_PUBLIC_SITE_URL` = `https://sizning-domeningiz.vercel.app`
   - `API_INTERNAL_URL` = `https://sizning-api.onrender.com` *(Render deploy bo‘lgandan keyin)*
   - `REVALIDATE_SECRET` = `tasodifiy-uzun-kalit`
3. **Deploy** bosing! *(Fallback tufayli backend hali yoqilmagan bo‘lsa ham sayt muvaffaqiyatli ochiladi.)*

### 2. Backend — Render (`apps/api`)
1. Render’da **New → Blueprint** (yoki Web Service) orqali ushbu repozitoriyni ulang (`render.yaml` tayyor).
2. Supabase Dashboard’dan `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` hamda Vercel’dagi `FRONTEND_URL`, `REVALIDATE_URL` (`https://.../api/revalidate`), `REVALIDATE_SECRET` ni kiriting.
3. Cron-job.org da har 10–14 daqiqada `GET https://sizning-api.onrender.com/api/v1/health` ga ping qo‘ying (Render uyqusi va Supabase 7 kunlik pauzasini oldini oladi).

### 3. Lokal ishga tushirish
```bash
pnpm install
pnpm --filter @portfolio/shared build
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm test
pnpm dev
```

- **Public sayt:** `http://localhost:3000/uz`
- **Admin panel:** `http://localhost:3000/admin` *(boshlang‘ich login/parol: `admin` / `admin`)*
- **API Docs (Swagger):** `http://localhost:4000/api/docs`
