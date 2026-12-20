# Texnik Topshiriq (TZ) — Mirsaidbek Turgunov Shaxsiy Portfolio Sayti va Admin Paneli

> **Versiya:** 1.2 (Tanqidiy audit + Avtomatik testlash va batafsil bosqichlar qo‘shilgan)  
> **Sana:** 2026-12-20  
> **Egasi:** Mirsaidbek Turgunov (`MIRSAIDBEK`)  
> **Holat:** Tasdiqlangan (Keyingi bosqich: Stitch orqali dizayn tayyorlash va MCP ulash)

---

## 1. Loyiha Maqsadi va Umumiy Tavsif

**Mirsaidbek Turgunov** (Web Developer & Frontend Developer) uchun noldan (0 dan) quriladigan, zamonaviy, tezkor, SEO-optimallashtirilgan shaxsiy portfolio veb-sayti va uni to‘liq boshqarish imkonini beruvchi **Admin Panel** tizimi.

### Asosiy talablar
- **To‘liq dinamik boshqaruv:** Saytdagi deyarli barcha kontent (matnlar, rasmlar, loyihalar, ish joylari, texnologiyalar, xizmatlar, kontaktlar, SEO teglar, bo‘limlar ko‘rinishi va hatto mavzu ranglari) Admin panel orqali kodga tegmasdan o‘zgartiriladi.
- **3 ta til (Multilingual):** O‘zbek (`uz` — asosiy/default), Rus (`ru`), Ingliz (`en`).
- **2 ta mavzu (Theme):** **Dark** (asosiy) va **Light** — barcha ranglar va dizayn tokenlari **CSS Variables** (`--var-name`) orqali boshqariladi.
- **Ko‘p kanalli bog‘lanish:** Mijoz bog‘lanish formasini to‘ldirganda xabar bir vaqtda:
  1. Ma’lumotlar bazasiga saqlanadi (**Admin Panel Inbox**);
  2. **Telegram Bot** orqali egasiga darhol yuboriladi;
  3. **Email** orqali xabarnoma yuboriladi.
- **Dizayn integratsiyasi:** TZ tasdiqlangach, dizayn **Stitch** platformasida tayyorlanadi va **Stitch MCP** orqali to‘g‘ridan-to‘g‘ri Next.js komponentlariga o‘giriladi.

---

## 2. Texnologiyalar Steki (Tech Stack)

### 2.1. Frontend + Admin Panel (`apps/web`)
| Texnologiya | Maqsadi |
| :--- | :--- |
| **Next.js 15 (App Router)** | SSR / ISR, SEO optimizatsiyasi, tezkor routing, API integratsiyasi |
| **TypeScript** | Qat’iy tiplash va xavfsiz kod |
| **Tailwind CSS** | CSS Variables bilan bog‘langan zamonaviy styling |
| **next-intl** (yoki custom DB-driven i18n) | 3 tilli routing (`/uz`, `/ru`, `/en`) va dinamik tarjimalar |
| **TanStack Query (React Query)** | Admin panelda server state, keshlash va mutatsiyalar |
| **React Hook Form + Zod** | Forma boshqaruvi va validatsiya |
| **Lucide React** | Zamonaviy vektor ikonalar |
| **Framer Motion** | Silliq animatsiyalar (`prefers-reduced-motion` qo‘llab-quvvatlashi bilan) |
| **dnd-kit** | Admin panelda loyihalar, texnologiyalar va bo‘limlarni sudrab tartiblash |

### 2.2. Backend API (`apps/api`)
| Texnologiya | Maqsadi |
| :--- | :--- |
| **NestJS (TypeScript)** | Modular, toza arxitekturali REST API |
| **Prisma ORM** | PostgreSQL bilan xavfsiz ishlash va migratsiyalar |
| **PostgreSQL** | Asosiy relyatsion ma’lumotlar bazasi |
| **Passport + JWT** | Admin autentifikatsiyasi (Access + Refresh Token, `HttpOnly` cookie) |
| **class-validator & class-transformer** | DTO validatsiya |
| **Swagger (`@nestjs/swagger`)** | Avtomatik API hujjatlashtirish (`/api/docs`) |
| **Throttler (`@nestjs/throttler`)** | Rate-limiting (bog‘lanish formasi va login himoyasi) |
| **Telegram Bot API (`axios` / `fetch`)** | Yangi arizalarni Telegram’ga yuborish |
| **Resend / Nodemailer (SMTP)** | Yangi arizalarni Email’ga yuborish |
| **Supabase JS SDK** | Rasmlar va CV PDF fayllarni Supabase Storage’ga yuklash |

### 2.3. Infratuzilma va Deploy (0$ Free Tier Arxitektura)
| Komponent | Platforma | Izoh |
| :--- | :--- | :--- |
| **Frontend + Admin UI** | **Vercel (Free)** | Global CDN, avtomatik SSL, ISR keshlash (`revalidateTag('portfolio')`) va build payti graceful fallback |
| **Backend API (NestJS)** | **Render (Free Web Service)** | 750 soat/oy tekin. Cold-start oldini olish uchun `/api/v1/health` (ichida `SELECT 1`) + tashqi cron ping (har 10–14 daqiqa) |
| **PostgreSQL Baza** | **Supabase (Free)** | Doimiy tekin 500MB PostgreSQL. `/health` dagi `SELECT 1` so‘rovi Supabase’ning 7 kunlik faolsizlik pauzasini ham oldini oladi |
| **Fayl/Rasm Storage** | **Supabase Storage (Free)** | 1GB tekin storage (`sharp` bilan WebP siqish + eski/ishlatilmayotgan fayllarni tozalash) |
| **Lokal Development** | **Docker Compose + pnpm** | Lokal PostgreSQL + NestJS + Next.js + `packages/shared` umumiy tiplar |

### 2.4. Cross-Origin Cookie va ISR Revalidate Mexanizmi
- **Same-Origin Proxy (Vercel ↔ Render):** Brauzerda `HttpOnly, SameSite=Lax` cookie’lar Safari va mobil brauzerlarda bloklanmasligi uchun Next.js `next.config.ts` da `rewrites` (`/api/v1/:path*` → Render API URL) ishlatiladi (yoki yagona root domen: `mirsaidbek.uz` + `api.mirsaidbek.uz`).
- **Instant ISR Revalidate:** Next.js’da maxfiy `REVALIDATE_SECRET` bilan himoyalangan `POST /api/revalidate` Route Handler yaratiladi. Admin panelda har qanday o‘zgarish saqlanganda NestJS ushbu endpointni chaqirib Vercel keshini darhol yangilaydi.
- **Build-Time xavfsizlik:** Vercel build paytida Render uxlab yotgan bo‘lsa build yiqilmasligi uchun public sahifalarda graceful fallback / timeout himoyasi qo‘llanadi.

---

## 3. Loyiha Papka Strukturasi (Monorepo)

```text
new portfolio/
├── docs/
│   └── TZ.md                   # Ushbu texnik topshiriq
├── PROJECT_STATUS.md           # Har yangi chat uchun loyiha holati va yo‘riqnoma
├── docker-compose.yml          # Lokal PostgreSQL muhiti
├── apps/
│   ├── web/                    # Next.js (Public Portfolio + Admin Panel)
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── [locale]/           # Public sayt (/uz, /ru, /en)
│   │   │   │   │   ├── layout.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   └── admin/              # Admin Panel (/admin/*)
│   │   │   │       ├── login/
│   │   │   │       ├── (dashboard)/
│   │   │   │       │   ├── page.tsx            # Statistika & Overview
│   │   │   │       │   ├── profile/            # Hero & Profil
│   │   │   │       │   ├── technologies/       # Texnologiyalar slider
│   │   │   │       │   ├── experience/         # Ish joyim
│   │   │   │       │   ├── projects/           # Loyihalarim
│   │   │   │       │   ├── services/           # Xizmatlarim
│   │   │   │       │   ├── contacts/           # Kontaktlar & Socials
│   │   │   │       │   ├── messages/           # Arizalar Inbox
│   │   │   │       │   ├── media/              # Media kutubxonasi
│   │   │   │       │   ├── translations/       # Barcha UI matnlari (3 til)
│   │   │   │       │   ├── sections/           # Bo‘limlar tartibi/toggle
│   │   │   │       │   ├── theme/              # CSS Variables muharriri
│   │   │   │       │   └── settings/           # SEO, Telegram, Email, Parol
│   │   │   ├── components/
│   │   │   │   ├── public/             # Header, Hero, TechSlider, Experience, Projects, Services, ContactForm, Footer
│   │   │   │   ├── admin/              # Sidebar, DataTable, ImageUpload, MultilingualInput, ColorPicker
│   │   │   │   └── ui/                 # Umumiy UI komponentlar
│   │   │   ├── lib/                    # API client, theme helpers, types
│   │   │   └── styles/
│   │   │       └── tokens.css          # 2 ta mavzu uchun CSS Variables
│   └── api/                    # NestJS Backend API
│       ├── prisma/
│       │   ├── schema.prisma
│       │   └── seed.ts                 # Eski sayt ma’lumotlari bilan boshlang‘ich seed
│       └── src/
│           ├── modules/
│           │   ├── auth/               # Login, Refresh, Logout, Change Password
│           │   ├── profile/            # Profil & Hero
│           │   ├── technologies/       # Texnologiyalar CRUD
│           │   ├── experience/         # Ish joylari CRUD
│           │   ├── projects/           # Loyihalar CRUD + view count
│           │   ├── services/           # Xizmatlar CRUD
│           │   ├── contacts/           # Ijtimoiy tarmoqlar va aloqa CRUD
│           │   ├── messages/           # Kontakt formasi + Inbox + TG/Email notification
│           │   ├── translations/       # 3 tilli UI matnlar
│           │   ├── theme/              # Light/Dark CSS Variables
│           │   ├── settings/           # SEO, Bo‘limlar tartibi, Telegram/Email sozlamalari
│           │   ├── upload/             # Supabase Storage fayl yuklash
│           │   ├── analytics/          # Tashriflar va statistikalar
│           │   └── public/             # Public sayt uchun yagona keshlanadigan agregat endpoint
│           └── common/                 # Guards, Decorators, Filters, Pipes
```

---

## 4. Sayt Strukturasi (Public Portfolio)

Sayt **Single Page + Smooth Scroll** formatida bo‘ladi va bo‘limlar quyidagi aniq tartibda joylashadi *(Admin paneldan bo‘limlarni yoqish/o‘chirish yoki tartibini o‘zgartirish mumkin)*:

### 4.1. Header (Sticky Navigation)
- **Chap tomon:** Brend logotipi va nomi (`MIRSAIDBEK` — admin paneldan o‘zgaradi).
- **Markaz (Desktop):** Navigatsiya linklari (`Bosh sahifa`, `Texnologiyalar`, `Ish joyim`, `Loyihalar`, `Xizmatlar`, `Aloqa`) — aktiv bo‘lim scroll bo‘yicha ajralib turadi.
- **O‘ng tomon:**
  - **Til almashtirgich:** `UZ | RU | EN` (tanlangan til URL va `localStorage` da saqlanadi).
  - **Mavzu almashtirgich:** Dark / Light toggle tugmasi.
  - **Mobil menyu:** Kichik ekranlar uchun drawer menyu.

### 4.2. Hero Bo‘limi
- **Status badge:** Masalan, *"Loyihalar uchun ochiq"* (yashil pulsatsiyali nuqta) yoki *"Hozircha band"* (admin paneldan toggle).
- **Rol / Yo‘nalish:** Masalan, `WEB DEVELOPER & FRONTEND DEVELOPER` (3 tilda).
- **Salomlashuv va Asosiy Sarlavha:** `Mirsaidbek Turgunov` (3 tilda).
- **Qisqa tavsif:** Zamonaviy web-saytlar, Telegram botlar va raqamli yechimlar haqida (3 tilda).
- **CTA Tugmalar:**
  - `Loyihalarimni ko‘rish` (scroll → `#projects`)
  - `Bog‘lanish` (scroll → `#contact`)
  - *(Ixtiyoriy)* `CV yuklab olish` (agar admin panelda PDF yuklangan bo‘lsa ko‘rinadi)
- **Portret rasmi:** Admin paneldan yuklanadigan profil rasmi.

### 4.3. Texnologiyalar (Avtomatik Slider / Marquee)
- Bo‘lim sarlavhasi va qisqa tavsifi (3 tilda).
- **Uzluksiz avtomatik slider (Infinite Marquee):** Har bir texnologiya kartasida SVG/rasm ikona va texnologiya nomi.
- Sichqoncha olib borilganda (hover) slider silliq to‘xtaydi.
- Pastida qo‘shimcha highlight badge (masalan, *Vibe Coding — AI yordamida tezkor ishlab chiqish* — admin paneldan tahrirlanadi yoki o‘chiriladi).

### 4.4. Ish Joyim (Workplace / Experience)
- Bo‘lim sarlavhasi (3 tilda).
- Kompaniya(lar) ro‘yxati:
  - Kompaniya nomi va logotipi (ixtiyoriy)
  - Lavozim (3 tilda)
  - Ishlagan davri (masalan, `2025 — Hozirgi vaqtgacha` / `Current` belgisi bilan)
  - Asosiy vazifalar va yutuqlar tavsifi (3 tilda)
  - Ishlatilgan texnologiyalar teglari

### 4.5. Loyihalarim (Projects Grid)
- Bo‘lim sarlavhasi va tavsifi (3 tilda).
- Karta strukturasi (3 ustunli responsive grid):
  - **Rasm (Cover image):** 16:9 nisbatda (rasm bo‘lmasa fallback gradient + ikona).
  - **Sarlavha (Title):** 3 tilda.
  - **Tavsif (Description):** 3 tilda.
  - **Texnologiya teglari:** Chip/badge ko‘rinishida.
  - **Tugmalar:**
    - `Live Demo` (tashqi havola, agar kiritilgan bo‘lsa)
    - `GitHub` (kod havolasi, agar kiritilgan bo‘lsa)
- Faqat `isVisible = true` loyihalar belgilangan `sortOrder` bo‘yicha chiqadi.

### 4.6. Xizmatlarim (Services Grid)
- Bo‘lim sarlavhasi (3 tilda).
- Xizmat kartalari:
  - Ikona (Lucide / custom SVG)
  - Badge / tartib raqami (masalan, `01`, `Popular` va h.k.)
  - Xizmat nomi (3 tilda)
  - Batafsil tavsif (3 tilda)

### 4.7. Bog‘lanish Formasi (Contact Form)
- Maydonlar:
  - **Ismingiz** (`name` — majburiy)
  - **Telegram / Telefon / Email** (`contact` — majburiy)
  - **Mavzu** (`subject` — ixtiyoriy)
  - **Xabar matni** (`message` — majburiy)
- Validatsiya + spam himoyasi (honeypot + backend rate-limit: 1 IP dan daqiqasiga max 3 ta so‘rov).
- Yuborilganda (Non-blocking oqim):
  1. NestJS API avval xabarni PostgreSQL’ga saqlaydi va foydalanuvchiga **darhol `201 Created`** qaytaradi (Telegram/Email sekinlashsa foydalanuvchi kutib qolmaydi);
  2. Fon rejimida (`Promise.allSettled`) Telegram Bot va Email orqali xabarnoma yuboriladi;
  3. Yuborish natijasi (`telegramSent`, `emailSent`, `notificationError`) bazada qayd etiladi; xato chiqsa Admin Inbox’da **"Qayta yuborish (Retry)"** tugmasi ishlaydi;
  4. Foydalanuvchiga 3 tilda muvaffaqiyat xabari ko‘rsatiladi.

### 4.8. Contact Ma’lumotlari & Footer
- **Kontakt kartalari:** Telegram, Instagram, LinkedIn, Telefon, GitHub, Email (har birining label va havolasi admin paneldan boshqariladi).
- **Footer:**
  - Brend nomi va qisqa tavsif (3 tilda)
  - Navigatsiya linklari
  - Ijtimoiy tarmoqlar ikonalari (TG, Insta, LinkedIn, Tel, GitHub)
  - Mualliflik huquqi (`© 2026 MIRSAIDBEK...`)
  - **Muhim:** Public saytning hech bir qismida (Header, Footer yoki boshqa joyda) Admin panelga o‘tkazadigan tugma yoki havola **bo‘lmaydi**. Admin panelga faqat to‘g‘ridan-to‘g‘ri `/admin` manzili orqali kiriladi.

---

## 5. Dizayn Tizimi va CSS Variables Arxitekturasi

Mavzular (Dark / Light) **faqat CSS Variables** orqali almashtiriladi. **Muhim qoida (Izolyatsiya):** Public sayt uchun `--site-*` prefiksli, Admin panel uchun esa alohida `--admin-*` prefiksli CSS o‘zgaruvchilar ishlatiladi — shunda Admin panelda sayt ranglari noto‘g‘ri sozlansa ham Admin panelning o‘zi hech qachon buzilmaydi.

Stitch MCP orqali olinadigan dizayn ranglari va tokenlari quyidagi `--site-*` o‘zgaruvchilarga bog‘lanadi:

```css
/* Default Public Site (Light Theme) */
:root,
[data-theme="light"] {
  --site-bg-primary: #FBF8FF;
  --site-bg-secondary: #F3F2FF;
  --site-bg-card: #FFFFFF;
  --site-bg-card-hover: #ECECFF;

  --site-text-primary: #091747;
  --site-text-secondary: #424754;
  --site-text-muted: #727785;

  --site-accent-primary: #0058BE;
  --site-accent-secondary: #2170E4;
  --site-accent-glow: #789DFE;
  --site-on-accent: #FFFFFF;

  --site-border-default: #C2C6D6;
  --site-border-hover: #2170E4;

  --site-radius-sm: 6px;
  --site-radius-md: 12px;
  --site-radius-lg: 16px;
  --site-radius-xl: 24px;
}

/* Dark Theme */
[data-theme="dark"] {
  --site-bg-primary: #091747;
  --site-bg-secondary: #0B1D5C;
  --site-bg-card: #1746A2;
  --site-bg-card-hover: #0D2C8E;

  --site-text-primary: #E6F0FF;
  --site-text-secondary: #B8C4FD;
  --site-text-muted: #7DB2FF;

  --site-accent-primary: #3B82F6;
  --site-accent-secondary: #7DB2FF;
  --site-accent-glow: #7DB2FF;
  --site-on-accent: #FFFFFF;

  --site-border-default: #2A4699;
  --site-border-hover: #7DB2FF;
}
```

### Dinamik Theme (Admin Panel integratsiyasi)
- Admin paneldagi **Mavzu sozlamalari** sahifasida foydalanuvchi Light va Dark uchun har bir CSS o‘zgaruvchining rangini o‘zgartirishi mumkin.
- Next.js `layout.tsx` serverda DB’dan joriy CSS variables’ni olib `<style id="dynamic-theme">` orqali HTML’ga joylaydi — natijada **FOUC (rang miltillashi)** bo‘lmaydi va barcha o‘zgarishlar darhol kuchga kiradi.
- Foydalanuvchi tanlagan mavzu (`dark` / `light`) `localStorage` + `cookie` da saqlanadi.

---

## 6. Admin Panel Strukturasi (`/admin`)

### 6.1. Kirish va Xavfsizlik Qoidalari
- **Yashirin kirish:** Public saytda `/admin` ga olib boradigan **hech qanday tugma yoki link bo‘lmaydi**. Kirish faqat brauzerda `domain.com/admin` manzilini terish orqali amalga oshiriladi.
- **Vaqtinchalik boshlang‘ich login/parol:** `login: admin`, `parol: admin` (seed orqali yaratiladi, `bcrypt` bilan xeshlanadi).
- **Parolni almashtirish eslatmasi:** Birinchi marta kirganda (yoki parol hali default `admin` holatida bo‘lsa) panel tepasida *"Xavfsizlik uchun vaqtinchalik parolni o‘zgartiring"* degan ogohlantirish banneri chiqib turadi (`mustChangePassword: true`). Parolni istalgan paytda `/admin/settings` sahifasidan almashtirish mumkin.
- **Autentifikatsiya:** JWT Access Token + Refresh Token (`HttpOnly`, `Secure`, `SameSite=Lax` cookies — Next.js same-origin proxy orqali), login endpointda rate-limiting (brute-force himoyasi).
- **Maxfiy kalitlar shifrlanishi va XSS himoyasi:**
  - Telegram Bot Token va Email/SMTP kalitlari bazada **AES-256-GCM** bilan shifrlangan holda saqlanadi, public endpointlarga hech qachon chiqarilmaydi va Admin UI’da faqat maskalangan ko‘rinishda (`***1234` + `isConfigured: true`) ko‘rsatiladi.
  - Yuklangan custom SVG fayllar backendda sanitarizatsiya qilinadi va saytda faqat `<img src>` orqali chiqariladi (`dangerouslySetInnerHTML` taqiqlanadi).

### 6.2. Admin Panel UX va Qulayliklari
- **Admin panelning o‘zi ham 3 tilda (`UZ` / `RU` / `EN`)** bo‘ladi, **Dark/Light** mavzuni va **Responsive** (mobil + planshet + desktop) ko‘rinishni qo‘llab-quvvatlaydi.
- **3 tilli kontent va Fallback qoidasi:** Har bir forma ichida toza **`[UZ] [RU] [EN]` tablari** bo‘ladi; to‘ldirilmagan tillar tab yonida ogohlantirish belgisi bilan ko‘rsatiladi. Saytda biror til bo‘sh qolsa avtomatik fallback zanjiri ishlaydi: `activeLang → uz → en → ru`.
- **Kodga tegmasdan 100% boshqaruv:** Saytdagi barcha matnlar, rasmlar, linklar, loyihalar, ish joylari, texnologiyalar, xizmatlar, bo‘limlar tartibi, SEO teglar va mavzu ranglari admin paneldan tahrirlanadi.
- **Avtomatik yangilanish (Instant Revalidate):** Admin panelda biror ma’lumot saqlanganda NestJS → Next.js `POST /api/revalidate` ni chaqiradi va o‘zgarishlar saytda soniyalar ichida ko‘rinadi.
- **Media va Rasm boshqaruvi:**
  - Kompyuter/telefondan **Drag & Drop** orqali rasm yuklash + ixtiyoriy tashqi **URL kiritish** imkoni.
  - Yuklangan rasmlar backendda (`sharp`) avtomatik **WebP** formatga optimizatsiya qilinib siqiladi, so‘ngra **Supabase Storage** ga saqlanadi.
  - Texnologiyalar uchun tayyor ikonalar ro‘yxatidan tanlash + o‘z SVG/rasmini yuklash imkoni.
  - **Media Kutubxonasi (`/admin/media`):** Barcha yuklangan fayllarni ko‘rish, o‘chirish va eski/ishlatilmayotgan (orphan) fayllarni Storage’dan tozalash imkoni (1GB limitni tejash uchun).

### 6.3. Admin Panel Bo‘limlari

| Bo‘lim | Yo‘l (Route) | Imkoniyatlar |
| :--- | :--- | :--- |
| **Kirish** | `/admin/login` | Login + Parol (boshlang‘ich: `admin` / `admin`), JWT HttpOnly cookie, brute-force himoyasi |
| **Dashboard** | `/admin` | Jami tashriflar, loyihalar ko‘rilishi, yangi arizalar soni, CV yuklanishlari, oxirgi 5 ta xabar, parolni o‘zgartirish eslatmasi |
| **Profil & Hero** | `/admin/profile` | Brend nomi, Logo (matn yoki rasm), Ism, Rol, Salomlashuv, Tavsif (`[UZ][RU][EN]` tablar), "Loyihalar uchun ochiq/band" toggle, Portret rasm yuklash, CV PDF yuklash |
| **Texnologiyalar** | `/admin/technologies` | CRUD, tayyor ikona tanlash yoki SVG/rasm yuklash, drag & drop tartiblash, ko‘rinish toggle, slider tezligi va qo‘shimcha badge matni |
| **Ish joyim** | `/admin/experience` | Kompaniya, lavozim (`[UZ][RU][EN]`), tavsif (`[UZ][RU][EN]`), boshlanish/tugash sanasi, "Hozirgi ish joyi" toggle, logo, texnologiya teglari, tartiblash |
| **Loyihalarim** | `/admin/projects` | CRUD, `[UZ][RU][EN]` title & desc, rasm yuklash (drag & drop / URL / Media kutubxonadan), teglar, Live URL, GitHub URL, `isVisible` toggle, drag & drop tartiblash |
| **Xizmatlarim** | `/admin/services` | CRUD, `[UZ][RU][EN]` title & desc, ikona tanlash, badge, `isVisible` toggle, tartiblash |
| **Kontaktlar & Footer** | `/admin/contacts` | Telegram, Instagram, LinkedIn, Telefon, GitHub, Email — qiymat, URL, ko‘rsatish/yashirish, Footer yili va barcha footer matnlari |
| **Arizalar (Inbox)** | `/admin/messages` | Barcha kelgan xabarlar, statuslar (`Yangi`, `O‘qilgan`, `Javob berildi`, `Arxiv`), status bo‘yicha filtr va qidiruv, Telegram/Email yuborilganlik statusi, o‘chirish |
| **Media Kutubxonasi** | `/admin/media` | Barcha yuklangan rasmlar/CV fayllar ro‘yxati, hajmi, URL nusxalash, yangi fayl yuklash (WebP optimizatsiya bilan) va o‘chirish |
| **UI Matnlar (3 til)** | `/admin/translations` | Navigatsiya, bo‘lim sarlavhalari, eyebrow, tugmalar, forma labellari — har bir kalitni `[UZ][RU][EN]` tablar orqali to‘liq tahrirlash |
| **Bo‘limlar boshqaruvi** | `/admin/sections` | Har bir sayt bo‘limini ko‘rsatish/yashirish (toggle) va sahifadagi ketma-ketligini drag & drop bilan o‘zgartirish |
| **Mavzu (Theme)** | `/admin/theme` | Light va Dark CSS o‘zgaruvchilarini rang tanlagich (Color Picker) bilan tahrirlash, jonli preview, **"Defaultga qaytarish"** tugmasi |
| **SEO & Tizim** | `/admin/settings` | 3 tilda SEO `title`, `description`, OG image, Favicon; Telegram Bot Token & Chat ID + Email sozlamalari (test xabar yuborish bilan); Admin parolini almashtirish |

---

## 7. Ma’lumotlar Bazasi Sxemasi (PostgreSQL + Prisma)

3 tilli maydonlar PostgreSQL’da `Json` formatida (`{ "uz": "...", "ru": "...", "en": "..." }`) saqlanadi — bu 3 tilni bitta so‘rovda tez olish va kelajakda til qo‘shishni juda osonlashtiradi.

### Asosiy jadvallar:
1. **`AdminUser`**: `id`, `username` (unique, default `admin`), `passwordHash`, `mustChangePassword` (default `true`), `name`, `refreshTokenHash`, `createdAt`, `updatedAt`
2. **`Profile`**: `id`, `brandName`, `fullName`, `isAvailable`, `portraitUrl`, `cvUrl`, `role (Json)`, `statusOpen (Json)`, `statusBusy (Json)`, `heroIntro (Json)`, `heroHeading (Json)`, `heroDescription (Json)`, `updatedAt`
3. **`Technology`**: `id`, `name`, `iconType` (`svg` | `image` | `lucide`), `iconValue`, `category`, `isVisible`, `sortOrder`, `createdAt`, `updatedAt`
4. **`Experience`**: `id`, `company`, `companyLogoUrl`, `role (Json)`, `description (Json)`, `startDate`, `endDate`, `isCurrent`, `tags (String[])`, `isVisible`, `sortOrder`, `createdAt`, `updatedAt`
5. **`Project`**: `id`, `slug`, `title (Json)`, `description (Json)`, `imageUrl`, `gradient`, `tags (String[])`, `liveUrl`, `githubUrl`, `viewsCount`, `isFeatured`, `isVisible`, `sortOrder`, `createdAt`, `updatedAt`
6. **`Service`**: `id`, `icon`, `badge`, `title (Json)`, `description (Json)`, `isVisible`, `sortOrder`, `createdAt`, `updatedAt`
7. **`ContactChannel`**: `id`, `type` (`telegram` | `instagram` | `linkedin` | `phone` | `github` | `email` | `custom`), `label`, `url`, `icon`, `showInContact`, `showInFooter`, `isVisible`, `sortOrder`
8. **`Message`**: `id`, `name`, `contact`, `subject`, `body`, `status` (`NEW` | `READ` | `REPLIED` | `ARCHIVED`), `telegramSent`, `emailSent`, `notificationError`, `ipAddress`, `createdAt`
9. **`UiTranslation`**: `id`, `key` (unique, masalan `nav.projects`), `value (Json: {uz, ru, en})`, `group`, `updatedAt`
10. **`SectionConfig`**: `id`, `key` (`hero`, `technologies`, `experience`, `projects`, `services`, `contact`), `isVisible`, `sortOrder`
11. **`ThemeConfig`**: `id`, `mode` (`light` | `dark`, unique), `variables (Json)`, `updatedAt`
12. **`SiteSettings`**: `id`, `seoTitle (Json)`, `seoDescription (Json)`, `ogImageUrl`, `faviconUrl`, `footerYear`, `footerEdition`, `techSliderSpeed`, `updatedAt` *(faqat public/safe sozlamalar)*
13. **`IntegrationSecret`**: `id`, `key` (`TELEGRAM_BOT_TOKEN` | `TELEGRAM_CHAT_ID` | `EMAIL_API_KEY` | `NOTIFICATION_EMAIL`), `encryptedValue` (AES-256-GCM), `updatedAt` *(hech qachon public API ga chiqmaydi)*
14. **`DailyStats`**: `id`, `date` (unique `YYYY-MM-DD`), `pageViews`, `projectClicks`, `cvDownloads` *(botlar filtrlangan kunlik yig‘ma statistika — 500MB bazani tejaydi)*
15. **`MediaAsset`**: `id`, `fileName`, `storagePath`, `url`, `mimeType`, `sizeBytes`, `width`, `height`, `createdAt` (Media kutubxonasi va Storage tozalash uchun)

---

## 8. API Endpoints (NestJS REST API)

Barcha endpointlar `/api/v1` prefiksi bilan ishlaydi va `/api/docs` da Swagger orqali hujjatlashtiriladi.

### Public Endpoints (Auth talab qilmaydi)
- `GET /api/v1/health` — Server va DB holati (`SELECT 1` bilan — Render uyqusi va Supabase 7 kunlik pauzasini oldini oladi)
- `GET /api/v1/public/portfolio` — Public sayt uchun barcha kerakli ma’lumotlar (Profile, Technologies, Experience, Projects, Services, Contacts, Translations, Sections, Theme, SEO) bitta tez so‘rovda
- `POST /api/v1/public/messages` — Bog‘lanish formasini yuborish (rate-limited → DB + Telegram + Email)
- `POST /api/v1/public/analytics` — Tashrif, loyiha bosilishi yoki CV yuklanishini qayd etish

### Auth Endpoints
- `POST /api/v1/auth/login` — Kirish (`access_token` + `refresh_token` HttpOnly cookie)
- `POST /api/v1/auth/refresh` — Tokenni yangilash
- `POST /api/v1/auth/logout` — Chiqish
- `GET /api/v1/auth/me` — Joriy admin ma’lumoti
- `PATCH /api/v1/auth/password` — Parolni almashtirish

### Admin Endpoints (JWT Guard bilan himoyalangan)
- `GET / PUT /api/v1/admin/profile`
- `GET / POST / PATCH / DELETE /api/v1/admin/technologies` (+ `PATCH /reorder`)
- `GET / POST / PATCH / DELETE /api/v1/admin/experience` (+ `PATCH /reorder`)
- `GET / POST / PATCH / DELETE /api/v1/admin/projects` (+ `PATCH /reorder`)
- `GET / POST / PATCH / DELETE /api/v1/admin/services` (+ `PATCH /reorder`)
- `GET / POST / PATCH / DELETE /api/v1/admin/contacts` (+ `PATCH /reorder`)
- `GET / PATCH / DELETE /api/v1/admin/messages` (+ `POST /api/v1/admin/messages/:id/retry` — Telegram/Email qayta yuborish)
- `GET / PUT /api/v1/admin/translations`
- `GET / PUT /api/v1/admin/sections`
- `GET / PUT / POST(reset) /api/v1/admin/theme`
- `GET / PUT /api/v1/admin/settings` (+ `POST /api/v1/admin/settings/test-notification`)
- `GET / POST / DELETE /api/v1/admin/media` (+ `DELETE /api/v1/admin/media/orphans` — ishlatilmayotgan fayllarni tozalash)
- `GET /api/v1/admin/analytics/summary` — Kunlik va umumiy statistika (`DailyStats`)
- `POST /api/revalidate` *(Next.js ichki Route Handler, `REVALIDATE_SECRET` bilan)* — ISR keshni darhol yangilash

---

## 9. SEO va Texnik Standartlar

- **Qidiruv tizimlari uchun:** `app/robots.ts` (`Disallow: /admin`), `app/sitemap.ts` (`/uz`, `/ru`, `/en` sahifalari), 3 til uchun `alternates.languages` (`hreflang`) meta teglari, dinamik OpenGraph va Twitter Card rasmlari.
- **Admin panelni yashirish:** `/admin` layoutida qat’iy `robots: { index: false, follow: false }` meta tegi qo‘yiladi.
- **Monorepo tiplar sinxronizatsiyasi:** `pnpm workspaces` + `packages/shared` ichida umumiy TypeScript interfeyslar va Zod sxemalar saqlanadi (`apps/web` va `apps/api` o‘rtasida tiplar doim mos bo‘ladi).

---

## 10. Xavfsizlik va Avtomatik Testlash Strategiyasi

Yuqori xavfsizlik va barqarorlikni ta’minlash uchun har bir muhim funksional avtomatik testlar bilan qoplanadi. Har bir bosqich yakunida `pnpm typecheck`, `pnpm lint` va `pnpm test` xatosiz o‘tishi majburiy.

### 10.1. Backend Testlari (`apps/api` — Jest + Supertest)
- **Auth & Access Control:**
  - To‘g‘ri login/parol bilan kirish (`HttpOnly` cookie o‘rnatilishi), noto‘g‘ri parolda `401`.
  - Brute-force himoyasi (ketma-ket noto‘g‘ri urinishlarda `429 Too Many Requests`).
  - JWT tokensiz yoki muddati o‘tgan token bilan `/api/v1/admin/*` endpointlariga murojaat qilganda qat’iy `401 Unauthorized`.
  - Refresh token yangilash, logout va parolni almashtirish (`mustChangePassword: true → false`).
- **Shifrlash va Ma’lumot Sizib Chiqmasligi (Secret Isolation):**
  - `IntegrationSecret` AES-256-GCM shifrlash va deshifrlash unit testlari.
  - `GET /api/v1/public/portfolio` javobida hech qachon `passwordHash`, `refreshTokenHash`, `telegramBotToken` yoki boshqa secretlar yo‘qligini tekshiruvchi integration test.
- **XSS & Fayl Yuklash Xavfsizligi:**
  - Custom SVG ichidagi `<script>`, `onload=`, `onerror=` kabi zararli kodlar sanitarizatsiya qilinishi.
  - Ruxsat etilmagan MIME-type (masalan `.exe`, `.html`, `.php`) yoki limitdan katta fayllar rad etilishi.
  - `sharp` orqali WebP konvertatsiya va orphan fayllarni tozalash testi.
- **CRUD, Validatsiya va ISR Revalidate:**
  - Barcha admin CRUD endpointlari (`profile`, `technologies`, `experience`, `projects`, `services`, `contacts`, `theme`, `translations`, `sections`) uchun DTO validatsiya, `reorder` va saqlanganda Next.js `/api/revalidate` chaqirilishi (mock bilan).
- **Bog‘lanish Formasi va Anti-Spam:**
  - Honeypot maydoni to‘ldirilganda spam so‘rov rad etilishi; IP rate-limit testi.
  - Xabar DB’ga saqlanishi, fon rejimida Telegram/Email chaqirilishi (`Promise.allSettled`), xato bo‘lganda `notificationError` yozilishi va `POST /messages/:id/retry` ishlashi.
- **Health & Analytics:**
  - `GET /api/v1/health` (`SELECT 1` bilan `200 OK`) va bot User-Agent’larni `DailyStats` dan filtrlash testi.

### 10.2. Frontend va E2E Testlari (`apps/web` — Vitest + Playwright)
- **Public Sayt (E2E):**
  - 3 til (`UZ` / `RU` / `EN`) almashishi va bo‘sh til maydonida fallback (`active → uz → en → ru`) ishlashi.
  - Dark / Light mavzu almashishi (`--site-*` CSS variables).
  - Public sahifada `/admin` ga olib boruvchi hech qanday tugma yoki havola **yo‘qligini** tekshirish.
  - Bog‘lanish formasi validatsiyasi va muvaffaqiyatli yuborish oqimi.
- **Admin Panel (E2E):**
  - Loginsiz `/admin` ga kirilganda `/admin/login` ga yo‘naltirilishi.
  - Login → birinchi kirishda parol almashtirish banneri ko‘rinishi.
  - Yangi loyiha qo‘shish (`[UZ][RU][EN]` tablar) → Public sahifada aks etishi.
  - Theme ranglarini o‘zgartirishda Admin panel (`--admin-*`) o‘zgarmasligi + *"Defaultga qaytarish"* ishlashi.
  - Inbox’da xabar statusini (`Yangi → O‘qilgan → Javob berildi`) o‘zgartirish va filtr.

---

## 11. Loyiha Bosqichlari (0 dan Production’gacha Batafsil Reja)

### 0-bosqich: Rejalashtirish va TZ *(Bajarildi)*
- **0.1.** Talablarni yig‘ish va eski `index.html` ni tahlil qilish.
- **0.2.** To‘liq `docs/TZ.md` (v1.2 — tanqidiy audit + testlash strategiyasi bilan) yaratish.
- **0.3.** `PROJECT_STATUS.md` va batafsil bosqichma-bosqich reja tuzish.

### 1-bosqich: Dizayn — Stitch + MCP *(Hozirgi bosqich)*
- **1.1.** Stitch’da Public sayt dizaynini tayyorlash (Dark va Light mavzular, 8 ta bo‘lim, Desktop + Mobile).
- **1.2.** Stitch’ni MCP orqali ulash.
- **1.3.** Stitch’dan dizayn tokenlarini (`--site-*` CSS variables, fontlar, layoutlar) olish va tasdiqlash.

### 2-bosqich: Monorepo Skeleti va Ma’lumotlar Bazasi
- **2.1.** `pnpm` monorepo tuzish (`apps/web`, `apps/api`, `packages/shared`).
- **2.2.** Lokal PostgreSQL uchun `docker-compose.yml` va `.env.example` fayllarini yaratish.
- **2.3.** Prisma `schema.prisma` yozish (barcha 15 ta jadval).
- **2.4.** Boshlang‘ich migratsiya va `seed.ts` (`admin`/`admin`, default 3 tilli matnlar, Light/Dark CSS variables, 6 ta bo‘lim, profil).
- **2.5.** `packages/shared` ichida umumiy TypeScript tiplar va Zod sxemalarni yaratish.

### 3-bosqich: NestJS Backend API (`apps/api`)
- **3.1.** Asosiy sozlamalar: Swagger (`/api/docs`), `ValidationPipe`, `Throttler`, CORS, `GET /api/v1/health` (`SELECT 1`).
- **3.2.** Auth moduli (`login`, `refresh`, `logout`, `me`, `change-password`, `bcrypt`, `HttpOnly` cookie, `mustChangePassword`) + Auth xavfsizlik testlari.
- **3.3.** Xavfsizlik servislari: AES-256-GCM shifrlash (`IntegrationSecret`) va SVG sanitarizatsiya + unit testlar.
- **3.4.** Media moduli: Supabase Storage, `sharp` WebP optimizatsiya, kutubxona CRUD, orphan tozalash + upload xavfsizlik testlari.
- **3.5.** Kontent CRUD modullari: `profile`, `technologies`, `experience`, `projects`, `services`, `contacts` (`reorder` + ISR `revalidate`) + CRUD testlari.
- **3.6.** CMS & Dizayn modullari: `translations`, `sections`, `theme` (Reset bilan), `settings` (Test notification bilan).
- **3.7.** Messages & Notifications moduli: `POST /public/messages` (DB → fon rejimida Telegram & Email), Admin Inbox + `retry` + anti-spam testlari.
- **3.8.** Public agregat (`GET /public/portfolio`) va `DailyStats` (bot-filtrlangan statistika) + secret isolation testi.

### 4-bosqich: Next.js Public Portfolio Sayti (`apps/web`)
- **4.1.** Next.js 15 sozlash: `rewrites` same-origin proxy (`/api/v1/*`), `POST /api/revalidate`, `robots.ts`, `sitemap.ts`.
- **4.2.** Theme (`--site-*`, FOUC’siz dinamik `<style>`) va 3 til (`/uz`, `/ru`, `/en`, fallback `active → uz → en → ru`, `hreflang`, dinamik SEO).
- **4.3.** Stitch dizayni asosida 8 ta bo‘limni kodlash: `Header`, `Hero`, `Texnologiyalar (avto slider)`, `Ish joyim`, `Loyihalarim`, `Xizmatlarim`, `Bog‘lanish formasi`, `Contact & Footer`.
- **4.4.** Bo‘limlar tartibi/toggle (`SectionConfig`), animatsiyalar (`prefers-reduced-motion`), build-time graceful fallback.

### 5-bosqich: Admin Panel (`/admin`)
- **5.1.** Admin layout (`--admin-*` izolyatsiyalangan tema, `noindex`, 3 tilli Admin UI, Dark/Light, Responsive Sidebar).
- **5.2.** `/admin/login`, Auth middleware va birinchi kirishda `admin`/`admin` parolini o‘zgartirish banneri.
- **5.3.** Umumiy Admin komponentlar: `[UZ][RU][EN]` `MultilingualInput`, `ImageUpload` (Drag & Drop + URL + Media), `DragSortList`, `ColorPicker`.
- **5.4.** Dashboard (`/admin`) — `DailyStats` statistikasi, yangi arizalar, oxirgi 5 ta xabar.
- **5.5.** Kontent CRUD sahifalari: `profile`, `technologies`, `experience`, `projects`, `services`, `contacts`.
- **5.6.** Arizalar Inbox (`/admin/messages` — status, filtr, qidiruv, *Retry*) va Media Kutubxonasi (`/admin/media`).
- **5.7.** CMS & Dizayn sahifalari: `translations`, `sections`, `theme` (jonli preview + Reset), `settings` (SEO, TG/Email test, Parol).

### 6-bosqich: To‘liq Avtomatik Testlash va Sifat Nazorati (QA)
- **6.1.** Backend Jest + Supertest to‘liq test suite (Auth, rate-limit, secret isolation, SVG/upload, CRUD, TG/Email).
- **6.2.** Frontend Vitest + Playwright E2E test suite (Public 3 til/2 mavzu/forma + Admin login/CRUD/Theme/Inbox).
- **6.3.** Lighthouse (Performance, SEO, Accessibility), mobil/desktop responsive va yakuniy xavfsizlik auditi.

### 7-bosqich: Production Deploy (0$ Free Tier) va Ishga Tushirish
- **7.1.** **Supabase:** PostgreSQL + Storage bucket sozlash, migratsiya + seed yurgizish.
- **7.2.** **Render:** `apps/api` deploy va env o‘zgaruvchilarni kiritish.
- **7.3.** **Vercel:** `apps/web` deploy, env sozlash va domen ulash.
- **7.4.** **Cron Ping:** Har 10–14 daqiqada `GET /api/v1/health` ga ping (Render + Supabase doim faol turishi uchun).
- **7.5.** **Jonli tekshiruv:** `/admin` parolini almashtirish, Telegram/Email test yuborish, real kontentni joylash.
