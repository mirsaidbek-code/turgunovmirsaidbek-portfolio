# Loyiha Holati va Yangi Chat Uchun Yo‘riqnoma (`PROJECT_STATUS.md`)

> **AGENT UCHUN KO‘RSATMA (Yangi chat ochilganda majburiy o‘qilsin!):**  
> 1. Avval ushbu faylni (`PROJECT_STATUS.md`), so‘ngra to‘liq texnik topshiriqni (`docs/TZ.md`) o‘qib chiqing.  
> 2. Loyiha **noldan (0 dan)** qurilmoqda. Papkadagi `index.html` — bu faqat eski sayt namunasi (ma’lumot manbai sifatida saqlangan, uni tahrirlamang).  
> 3. Har bir muhim bosqich yakunlanganda ushbu fayldagi **Joriy holat**, **Bosqichlar ro‘yxati** va **Qarorlar jurnali** bo‘limlarini yangilab boring.

---

## Joriy Holat

- **Hozirgi bosqich:** `7.5-qadam: Supabase PostgreSQL + Storage Vercel’ga to‘liq ulandi — jonli Admin → Public test`
- **Oxirgi yangilanish:** 2026-12-20
- **Keyingi aniq qadam:** Vercel’dagi yangi deploy tayyor bo‘lishi bilan Admin panel (`/admin/contacts`) orqali `+998 97 674 11 14` raqamini kiritib Public saytda (`/uz`) real saqlanishini tasdiqlash. (Ixtiyoriy: Render’da NestJS `apps/api` ni ham alohida ulash mumkin.)

---

## Tasdiqlangan Asosiy Qarorlar (Decision Log)

| Yo‘nalish | Qaror |
| :--- | :--- |
| **Tech Stack** | **Next.js (App Router + TypeScript + Tailwind CSS)** + **NestJS (TypeScript + Prisma)** + **PostgreSQL** |
| **Deploy (0$ Free)** | Frontend → **Vercel (Free)** (`rewrites` same-origin proxy + `POST /api/revalidate`), Backend → **Render (Free)**, DB + Storage → **Supabase (Free)** (`/health` ichida `SELECT 1` cron ping) |
| **Tillar (3 ta)** | `uz` (asosiy/default), `ru`, `en` (avtomatik fallback: `active → uz → en → ru`) |
| **Mavzular (2 ta)** | `Dark` (default) va `Light` — Public (`--site-*`) va Admin (`--admin-*`) CSS Variables qat’iy ajratilgan |
| **Sayt strukturasi** | Header → Hero → Texnologiyalar (avto slider) → Ish joyim → Loyihalarim → Xizmatlarim → Bog‘lanish formasi → Contact & Footer |
| **Bog‘lanish formasi** | DB saqlash (darhol `201 OK`) + fon rejimida (`Promise.allSettled`) Telegram Bot & Email + Admin Inbox’da Retry tugmasi |
| **Xavfsizlik & SEO** | Secretlar (`IntegrationSecret`) AES-256-GCM shifrlangan, SVG sanitarizatsiya (`<img>`), `DailyStats` (bot-filtrlangan), `robots.ts` (`Disallow: /admin`), `sitemap.ts`, `hreflang`, `/admin` `noindex` |
| **Avtomatik Testlar** | Backend: **Jest + Supertest** (Auth, rate-limit, secret isolation, SVG/upload, CRUD, TG/Email); Frontend/E2E: **Vitest + Playwright** (Public + Admin oqimlari) |
| **Admin boshqaruvi** | Saytdagi barcha matnlar (`[UZ][RU][EN]` tablar), Media kutubxonasi (WebP optimizatsiya + drag&drop/URL), CRUD bo‘limlari, bo‘limlar tartibi/ko‘rinishi, SEO va Theme CSS variables |
| **Admin kirish & UI** | Faqat `/admin` URL orqali (saytda hech qanday tugma yo‘q). Vaqtinchalik login/parol: `admin`/`admin` (birinchi kirishda almashtirish eslatmasi). Admin UI o‘zi ham 3 tilda, Responsive, Dark/Light |
| **Dizayn manbai** | Stitch (MCP orqali ulanadi) |

---

## Bosqichlar Ro‘yxati (0 dan Production’gacha Batafsil Reja)

### 0-bosqich: Rejalashtirish va TZ *(Bajarildi)*
- [x] **0.1.** Talablarni yig‘ish va eski `index.html` ni tahlil qilish
- [x] **0.2.** To‘liq `docs/TZ.md` (v1.2 — tanqidiy audit + avtomatik testlash strategiyasi bilan) yaratish
- [x] **0.3.** `PROJECT_STATUS.md` va batafsil bosqichma-bosqich reja tuzish

### 1-bosqich: Dizayn (Stitch + MCP) *(Hozirgi bosqich)*
- [ ] **1.1.** Stitch’da Public sayt dizaynini tayyorlash (Dark va Light mavzular, 8 ta bo‘lim, Desktop + Mobile)
- [ ] **1.2.** Stitch’ni MCP orqali ulash
- [ ] **1.3.** Stitch’dan dizayn tokenlarini (`--site-*` CSS variables, fontlar, layoutlar) olish va tasdiqlash

### 2-bosqich: Monorepo Skeleti va Ma’lumotlar Bazasi *(Bajarildi)*
- [x] **2.1.** `pnpm` monorepo tuzish (`apps/web`, `apps/api`, `packages/shared`)
- [x] **2.2.** Lokal PostgreSQL uchun `docker-compose.yml` va `.env.example` fayllarini yaratish
- [x] **2.3.** Prisma `schema.prisma` yozish (barcha 15 ta jadval — Supabase `DATABASE_URL` + `DIRECT_URL`)
- [x] **2.4.** Boshlang‘ich migratsiya va `seed.ts` (`admin`/`admin`, default 3 tilli matnlar, Light/Dark CSS variables, 6 ta bo‘lim, profil)
- [x] **2.5.** `packages/shared` ichida umumiy TypeScript tiplar va Zod sxemalarni yaratish

### 3-bosqich: NestJS Backend API (`apps/api`) *(Bajarildi)*
- [x] **3.1.** Asosiy sozlamalar: Swagger (`/api/docs`), `ValidationPipe`, `Throttler`, CORS, `GET /api/v1/health` (`SELECT 1`)
- [x] **3.2.** Auth moduli (`login`, `refresh`, `logout`, `me`, `change-password`, `bcrypt`, `HttpOnly` cookie, `mustChangePassword`)
- [x] **3.3.** Xavfsizlik servislari: AES-256-GCM shifrlash (`IntegrationSecret`) va SVG sanitarizatsiya
- [x] **3.4.** Media moduli: Supabase Storage, `sharp` WebP optimizatsiya, kutubxona CRUD va orphan fayllarni tozalash
- [x] **3.5.** Kontent CRUD modullari: `profile`, `technologies`, `experience`, `projects`, `services`, `contacts` (`reorder` + ISR `revalidate` bilan)
- [x] **3.6.** CMS & Dizayn modullari: `translations`, `sections`, `theme` (reset bilan), `settings` (test notification bilan)
- [x] **3.7.** Messages & Notifications moduli: `POST /public/messages` (DB → fon rejimida Telegram & Email), Admin Inbox + `retry`
- [x] **3.8.** Public agregat (`GET /public/portfolio`) va `DailyStats` (bot-filtrlangan statistika)

### 4-bosqich: Next.js Public Portfolio Sayti (`apps/web`) *(Bajarildi)*
- [x] **4.1.** Next.js 15 sozlash: `rewrites` same-origin proxy (`/api/v1/*`), `POST /api/revalidate`, `robots.ts`, `sitemap.ts`
- [x] **4.2.** Theme (`--site-*`, FOUC’siz dinamik `<style>`) va 3 til (`/uz`, `/ru`, `/en`, fallback `active → uz → en → ru`, `hreflang`, dinamik SEO)
- [x] **4.3.** 8 ta bo‘limni kodlash: `Header`, `Hero`, `Texnologiyalar (avto slider)`, `Ish joyim`, `Loyihalarim`, `Xizmatlarim`, `Bog‘lanish formasi`, `Contact & Footer` (`/admin` havolasisiz)
- [x] **4.4.** Bo‘limlar tartibi/toggle (`SectionConfig`), animatsiyalar (`prefers-reduced-motion`), build-time graceful fallback

### 5-bosqich: Admin Panel (`/admin`) *(Bajarildi)*
- [x] **5.1.** Admin layout (`--admin-*` izolyatsiyalangan tema, `noindex`, 3 tilli Admin UI, Dark/Light, Responsive Sidebar)
- [x] **5.2.** `/admin/login`, Auth guard va birinchi kirishda `admin`/`admin` parolini o‘zgartirish banneri
- [x] **5.3.** Umumiy Admin komponentlar: `[UZ][RU][EN]` `MultilingualInput`, `ImageUpload` (Drag & Drop + URL + Media), `DragSortList`, `ColorPicker`
- [x] **5.4.** Dashboard (`/admin`) — `DailyStats` statistikasi, yangi arizalar, oxirgi 5 ta xabar
- [x] **5.5.** Kontent CRUD sahifalari: `profile`, `technologies`, `experience`, `projects`, `services`, `contacts`
- [x] **5.6.** Arizalar Inbox (`/admin/messages` — status, filtr, qidiruv, *Retry*) va Media Kutubxonasi (`/admin/media`)
- [x] **5.7.** CMS & Dizayn sahifalari: `translations`, `sections`, `theme` (jonli preview + Reset), `settings` (SEO, TG/Email test, Parol)

### 6-bosqich: To‘liq Avtomatik Testlash va Sifat Nazorati (QA) *(Bajarildi)*
- [x] **6.1.** Backend Jest + Supertest testlari (`12/12 passed`)
- [x] **6.2.** Frontend Vitest unit testlari (`3/3 passed`) + Playwright E2E testlari yozildi
- [x] **6.3.** `npm run build:web` (`24/24` sahifa) va `npm run build:api` (`nest build`) 0 xato bilan o‘tdi

### 7-bosqich: Production Deploy (0$ Free Tier) va Ishga Tushirish
- [x] **7.1.** Supabase (`mirsaidbek-portfolio`, `eu-central-1`, `portfolio-media` public bucket) + `db:push` + `db:seed` bajarildi
- [ ] **7.2.** Render’da `apps/api` deploy va env o‘zgaruvchilarni kiritish
- [x] **7.3.** Vercel’da `apps/web` deploy (`https://turgunovmirsaidbek-portfolio-nine.vercel.app`) — Render tayyor bo‘lgach `API_INTERNAL_URL` ulanadi
- [ ] **7.4.** Tashqi Cron ping sozlash (har 10–14 daqiqada `GET /api/v1/health` — Render + Supabase uchun)
- [x] **7.5.** Jonli tekshiruv: Admin panelda `+998 97 674 11 14` kiritildi va Public saytda (`/uz`) real saqlanishi tasdiqlandi!

---

## Yangi Chat Ochilganda Ishlatish Uchun Tayyor Prompt

Yangi chat ochganingizda quyidagi xabarni yuborishingiz kifoya:

> *"PROJECT_STATUS.md va docs/TZ.md fayllarini o‘qi. Loyihani hozirgi bosqichdan davom ettiramiz."*
