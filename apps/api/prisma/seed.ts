import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { DEFAULT_DARK_THEME, DEFAULT_LIGHT_THEME } from '@portfolio/shared';

const prisma = new PrismaClient({
  datasourceUrl: process.env.DIRECT_URL || process.env.DATABASE_URL,
});

const DEFAULT_TRANSLATIONS: Array<{
  key: string;
  group: string;
  value: { uz: string; ru: string; en: string };
}> = [
  // Navigation
  { key: 'nav.home', group: 'nav', value: { uz: 'Bosh sahifa', ru: 'Главная', en: 'Home' } },
  { key: 'nav.technologies', group: 'nav', value: { uz: 'Texnologiyalar', ru: 'Технологии', en: 'Technologies' } },
  { key: 'nav.experience', group: 'nav', value: { uz: 'Ish joyim', ru: 'Опыт работы', en: 'Experience' } },
  { key: 'nav.projects', group: 'nav', value: { uz: 'Loyihalar', ru: 'Проекты', en: 'Projects' } },
  { key: 'nav.services', group: 'nav', value: { uz: 'Xizmatlar', ru: 'Услуги', en: 'Services' } },
  { key: 'nav.contact', group: 'nav', value: { uz: 'Aloqa', ru: 'Контакты', en: 'Contact' } },
  // Hero
  { key: 'hero.ctaProjects', group: 'hero', value: { uz: 'Loyihalarimni ko‘rish', ru: 'Смотреть проекты', en: 'View My Projects' } },
  { key: 'hero.ctaContact', group: 'hero', value: { uz: 'Bog‘lanish', ru: 'Связаться', en: 'Contact Me' } },
  { key: 'hero.ctaCv', group: 'hero', value: { uz: 'CV yuklab olish', ru: 'Скачать резюме', en: 'Download CV' } },
  // Technologies
  { key: 'tech.eyebrow', group: 'technologies', value: { uz: 'TEXNOLOGIK STEK', ru: 'ТЕХНОЛОГИЧЕСКИЙ СТЕК', en: 'TECH STACK' } },
  { key: 'tech.title', group: 'technologies', value: { uz: 'Texnologiyalar', ru: 'Технологии', en: 'Technologies' } },
  { key: 'tech.subtitle', group: 'technologies', value: { uz: 'Loyihalarni tezkor, ishonchli va sifatli qurishda foydalanadigan asosiy vositalar.', ru: 'Ключевые инструменты для быстрой и надёжной реализации проектов.', en: 'Core tools and technologies I use to craft fast, reliable digital products.' } },
  // Experience
  { key: 'experience.eyebrow', group: 'experience', value: { uz: 'KARYERA VA TAJRIBA', ru: 'КАРЬЕРА И ОПЫТ', en: 'CAREER & EXPERIENCE' } },
  { key: 'experience.title', group: 'experience', value: { uz: 'Ish joyim', ru: 'Место работы', en: 'Work Experience' } },
  { key: 'experience.present', group: 'experience', value: { uz: 'Hozirgacha', ru: 'По настоящее время', en: 'Present' } },
  // Projects
  { key: 'projects.eyebrow', group: 'projects', value: { uz: 'PORTFOLIO NAMUNALARI', ru: 'ПРИМЕРЫ РАБОТ', en: 'SELECTED WORKS' } },
  { key: 'projects.title', group: 'projects', value: { uz: 'Loyihalarim', ru: 'Мои проекты', en: 'My Projects' } },
  { key: 'projects.subtitle', group: 'projects', value: { uz: 'Biznes va foydalanuvchilar uchun yaratilgan zamonaviy web-saytlar, botlar va tizimlar.', ru: 'Современные веб-сайты, боты и цифровые продукты для бизнеса и пользователей.', en: 'Modern websites, Telegram bots, and digital systems crafted for real impact.' } },
  { key: 'projects.liveDemo', group: 'projects', value: { uz: 'Live Demo', ru: 'Live Demo', en: 'Live Demo' } },
  { key: 'projects.sourceCode', group: 'projects', value: { uz: 'GitHub', ru: 'GitHub', en: 'GitHub' } },
  { key: 'projects.empty', group: 'projects', value: { uz: 'Loyihalar hali qo‘shilmagan.', ru: 'Проекты пока не добавлены.', en: 'No projects added yet.' } },
  // Services
  { key: 'services.eyebrow', group: 'services', value: { uz: 'PROFESSIONAL XIZMATLAR', ru: 'ПРОФЕССИОНАЛЬНЫЕ УСЛУГИ', en: 'WHAT I OFFER' } },
  { key: 'services.title', group: 'services', value: { uz: 'Mening xizmatlarim', ru: 'Мои услуги', en: 'My Services' } },
  // Contact
  { key: 'contact.eyebrow', group: 'contact', value: { uz: 'ALOQA', ru: 'КОНТАКТЫ', en: 'CONTACT' } },
  { key: 'contact.title', group: 'contact', value: { uz: 'Keling, birgalikda ishlaymiz', ru: 'Давайте работать вместе', en: "Let's Work Together" } },
  { key: 'contact.subtitle', group: 'contact', value: { uz: 'Yangi loyiha yoki hamkorlik bo‘yicha quyidagi kanallar yoki forma orqali bog‘laning.', ru: 'Свяжитесь со мной напрямую через любой канал или форму ниже.', en: 'Reach out via any channel below or send a direct message to discuss your project.' } },
  { key: 'contact.formEyebrow', group: 'contact', value: { uz: 'TEZKOR XABAR', ru: 'БЫСТРОЕ СООБЩЕНИЕ', en: 'QUICK MESSAGE' } },
  { key: 'contact.formTitle', group: 'contact', value: { uz: 'Xabar qoldiring', ru: 'Оставьте сообщение', en: 'Send a Message' } },
  { key: 'contact.formDesc', group: 'contact', value: { uz: 'Loyihangiz haqida qisqacha yozing — xabaringiz darhol yetib boradi.', ru: 'Кратко расскажите о проекте — сообщение сразу попадёт ко мне.', en: 'Tell me briefly about your project — I will reply promptly.' } },
  { key: 'contact.nameLabel', group: 'contact', value: { uz: 'Ismingiz', ru: 'Ваше имя', en: 'Your Name' } },
  { key: 'contact.contactInputLabel', group: 'contact', value: { uz: 'Telegram / Telefon / Email', ru: 'Telegram / Телефон / Email', en: 'Telegram / Phone / Email' } },
  { key: 'contact.subjectLabel', group: 'contact', value: { uz: 'Mavzu', ru: 'Тема', en: 'Subject' } },
  { key: 'contact.messageLabel', group: 'contact', value: { uz: 'Xabar matni', ru: 'Сообщение', en: 'Message' } },
  { key: 'contact.sendBtn', group: 'contact', value: { uz: 'Yuborish', ru: 'Отправить', en: 'Send Message' } },
  { key: 'contact.sentOk', group: 'contact', value: { uz: 'Xabaringiz muvaffaqiyatli yuborildi! Tez orada javob beraman.', ru: 'Сообщение успешно отправлено! Я скоро свяжусь с вами.', en: 'Your message has been sent! I will get back to you soon.' } },
  // Footer
  { key: 'footer.desc', group: 'footer', value: { uz: 'Web Developer, Frontend Developer va raqamli yechimlar bo‘yicha shaxsiy portfolio.', ru: 'Персональное портфолио Web Developer и специалиста по цифровым решениям.', en: 'Personal portfolio of Mirsaidbek — Web Developer and Digital Solutions Creator.' } },
  { key: 'footer.rightsSuffix', group: 'footer', value: { uz: 'Barcha huquqlar himoyalangan.', ru: 'Все права защищены.', en: 'All rights reserved.' } },
];

async function main() {
  // 1. Default Admin User (login: admin)
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'Iphone2027';
  const passwordHash = await bcrypt.hash(initialPassword, 12);
  await prisma.adminUser.upsert({
    where: { username: 'admin' },
    update:
      process.env.FORCE_RESET_ADMIN_PASSWORD === 'true'
        ? { passwordHash, mustChangePassword: false }
        : {},
    create: {
      username: 'admin',
      passwordHash,
      mustChangePassword: false,
      name: 'Mirsaidbek Admin',
    },
  });

  // 2. Profile
  await prisma.profile.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      brandName: 'MIRSAIDBEK',
      fullName: 'Mirsaidbek Turgunov',
      isAvailable: true,
      role: {
        uz: 'WEB DEVELOPER & FULL-STACK DEVELOPER',
        ru: 'WEB DEVELOPER & FULL-STACK DEVELOPER',
        en: 'WEB DEVELOPER & FULL-STACK DEVELOPER',
      },
      statusOpen: {
        uz: 'Loyihalar uchun ochiq',
        ru: 'Открыт для проектов',
        en: 'Available for projects',
      },
      statusBusy: {
        uz: 'Hozircha band',
        ru: 'Сейчас занят',
        en: 'Currently busy',
      },
      heroIntro: {
        uz: 'Salom, men Mirsaidbek Turgunov',
        ru: 'Привет, я Мирсаидбек Тургунов',
        en: "Hi, I'm Mirsaidbek Turgunov",
      },
      heroHeading: {
        uz: 'Mirsaidbek Turgunov',
        ru: 'Мирсаидбек Тургунов',
        en: 'Mirsaidbek Turgunov',
      },
      heroDescription: {
        uz: 'Zamonaviy web-saytlar, Telegram botlar va biznes uchun raqamli yechimlar yarataman.',
        ru: 'Создаю современные веб-сайты, Telegram-боты и цифровые решения для бизнеса.',
        en: 'Building modern websites, Telegram bots, and scalable digital solutions for businesses.',
      },
      vibeBadgeTitle: 'Vibe Coding',
      vibeBadgeDesc: {
        uz: '— Tezkor AI yordamida prototiplash va ishlab chiqish',
        ru: '— Быстрое AI-прототипирование и разработка',
        en: '— Rapid AI-assisted prototyping and development',
      },
    },
  });

  // 3. Themes (Light & Dark CSS Variables)
  await prisma.themeConfig.upsert({
    where: { mode: 'light' },
    update: {},
    create: { mode: 'light', variables: DEFAULT_LIGHT_THEME as unknown as Record<string, string> },
  });
  await prisma.themeConfig.upsert({
    where: { mode: 'dark' },
    update: {},
    create: { mode: 'dark', variables: DEFAULT_DARK_THEME as unknown as Record<string, string> },
  });

  // 4. Section Configs (6 main sections in user-requested order)
  const sections = ['hero', 'technologies', 'experience', 'projects', 'services', 'contact'];
  for (let i = 0; i < sections.length; i++) {
    await prisma.sectionConfig.upsert({
      where: { key: sections[i] },
      update: {},
      create: { key: sections[i], isVisible: true, sortOrder: i },
    });
  }

  // 5. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      seoTitle: {
        uz: 'Mirsaidbek Turgunov — Web Developer',
        ru: 'Мирсаидбек Тургунов — Web Developer',
        en: 'Mirsaidbek Turgunov — Web Developer',
      },
      seoDescription: {
        uz: 'Mirsaidbek Turgunov — Web Developer, Frontend & Full-Stack Developer. Zamonaviy web-saytlar, Telegram botlar va raqamli yechimlar.',
        ru: 'Мирсаидбек Тургунов — Web Developer. Современные веб-сайты, Telegram-боты и цифровые решения.',
        en: 'Mirsaidbek Turgunov — Web Developer. Modern websites, Telegram bots, and digital solutions.',
      },
      footerYear: '2026',
      footerEdition: 'Royal Sapphire Edition',
      techSliderSpeed: 36,
    },
  });

  // 6. UI Translations
  for (const item of DEFAULT_TRANSLATIONS) {
    await prisma.uiTranslation.upsert({
      where: { key: item.key },
      update: {},
      create: item,
    });
  }

  // 7. Initial Sample Data (only if empty)
  if ((await prisma.technology.count()) === 0) {
    await prisma.technology.createMany({
      data: [
        { name: 'Next.js', iconType: 'lucide', iconValue: 'globe', category: 'Frontend', sortOrder: 0 },
        { name: 'React', iconType: 'lucide', iconValue: 'atom', category: 'Frontend', sortOrder: 1 },
        { name: 'TypeScript', iconType: 'lucide', iconValue: 'file-code-2', category: 'Language', sortOrder: 2 },
        { name: 'NestJS', iconType: 'lucide', iconValue: 'server', category: 'Backend', sortOrder: 3 },
        { name: 'PostgreSQL', iconType: 'lucide', iconValue: 'database', category: 'Database', sortOrder: 4 },
        { name: 'Tailwind CSS', iconType: 'lucide', iconValue: 'palette', category: 'Styling', sortOrder: 5 },
        { name: 'Prisma', iconType: 'lucide', iconValue: 'layers', category: 'ORM', sortOrder: 6 },
        { name: 'Docker', iconType: 'lucide', iconValue: 'container', category: 'DevOps', sortOrder: 7 },
      ],
    });
  }

  if ((await prisma.experience.count()) === 0) {
    await prisma.experience.create({
      data: {
        company: 'Freelance & Digital Studio',
        role: {
          uz: 'Full-Stack Web Developer',
          ru: 'Full-Stack Web Developer',
          en: 'Full-Stack Web Developer',
        },
        description: {
          uz: 'Bizneslar uchun zamonaviy web-ilovalar, admin panellar, CRM tizimlari va Telegram botlar ishlab chiqish.',
          ru: 'Разработка современных веб-приложений, админ-панелей, CRM-систем и Telegram-ботов для бизнеса.',
          en: 'Designing and building modern web applications, admin panels, CRM systems, and Telegram bots.',
        },
        startDate: '2024-01',
        isCurrent: true,
        tags: ['Next.js', 'NestJS', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
        sortOrder: 0,
      },
    });
  }

  const defaultProjects = [
    {
      slug: 'docsheet',
      title: { uz: 'DocSheet', ru: 'DocSheet', en: 'DocSheet' },
      description: {
        uz: 'Hujjatlar va jadvallar bilan tezkor ishlash uchun qulay zamonaviy web-ilova.',
        ru: 'Удобное современное веб-приложение для быстрой работы с документами и таблицами.',
        en: 'A fast, modern web application for working seamlessly with documents and spreadsheets.',
      },
      gradient: 'linear-gradient(135deg, #0F172A 0%, #2563EB 100%)',
      tags: ['Web App', 'Docs', 'Sheets', 'Vercel'],
      liveUrl: 'https://doc-sheet-umber.vercel.app/',
      githubUrl: null,
      isFeatured: true,
      sortOrder: 0,
    },
    {
      slug: 'codetoimage',
      title: { uz: 'CodeToImage', ru: 'CodeToImage', en: 'CodeToImage' },
      description: {
        uz: 'Dastur kodlarini chiroyli, estetik va yuqori sifatli rasm ko‘rinishiga o‘giruvchi web-vosita.',
        ru: 'Веб-инструмент для превращения фрагментов кода в стильные изображения высокого качества.',
        en: 'Turn code snippets into clean, customizable, high-resolution images for sharing.',
      },
      gradient: 'linear-gradient(135deg, #1E1B4B 0%, #7C3AED 100%)',
      tags: ['Developer Tool', 'UI/UX', 'Canvas', 'Vercel'],
      liveUrl: 'https://codetoimage-theta.vercel.app/',
      githubUrl: null,
      isFeatured: true,
      sortOrder: 1,
    },
    {
      slug: 'password-generator',
      title: { uz: 'Password Generator', ru: 'Password Generator', en: 'Password Generator' },
      description: {
        uz: 'Xavfsiz va kuchli parollarni sozlanadigan parametrlar bilan bir zumda yaratuvchi web-ilova.',
        ru: 'Веб-приложение для мгновенной генерации надёжных паролей с гибкими настройками.',
        en: 'Generate strong, customizable, secure passwords in one click.',
      },
      gradient: 'linear-gradient(135deg, #064E3B 0%, #059669 100%)',
      tags: ['Security', 'Utility', 'Web App', 'Vercel'],
      liveUrl: 'https://password-generator-three-eta-86.vercel.app/',
      githubUrl: null,
      isFeatured: true,
      sortOrder: 2,
    },
  ];
  for (const proj of defaultProjects) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: proj,
    });
  }

  if ((await prisma.service.count()) === 0) {
    await prisma.service.createMany({
      data: [
        {
          icon: 'layout',
          badge: '01',
          title: { uz: 'Web-sayt yaratish', ru: 'Разработка веб-сайтов', en: 'Web Development' },
          description: {
            uz: 'Tezkor, zamonaviy va SEO-optimallashtirilgan landing page, korporativ sayt va web-ilovalar.',
            ru: 'Быстрые, современные и SEO-оптимизированные лендинги, корпоративные сайты и веб-приложения.',
            en: 'Fast, modern, SEO-optimized landing pages, business websites, and full-stack web applications.',
          },
          sortOrder: 0,
        },
        {
          icon: 'bot',
          badge: '02',
          title: { uz: 'Telegram Botlar', ru: 'Telegram-боты', en: 'Telegram Bots' },
          description: {
            uz: 'Buyurtma qabul qilish, CRM integratsiya va biznes jarayonlarini avtomatlashtiruvchi botlar.',
            ru: 'Боты для приёма заказов, интеграции с CRM и автоматизации бизнес-процессов.',
            en: 'Automated Telegram bots for orders, notifications, CRM integrations, and workflows.',
          },
          sortOrder: 1,
        },
        {
          icon: 'shield-check',
          badge: '03',
          title: { uz: 'Admin Panel & API', ru: 'Админ-панели и API', en: 'Admin Panels & APIs' },
          description: {
            uz: 'Xavfsiz backend API va kontentni qulay boshqarish uchun maxsus admin boshqaruv panellari.',
            ru: 'Надёжные backend API и удобные панели управления для полного контроля над контентом.',
            en: 'Secure REST APIs and tailored admin dashboards for effortless content management.',
          },
          sortOrder: 2,
        },
      ],
    });
  }

  if ((await prisma.contactChannel.count()) === 0) {
    await prisma.contactChannel.createMany({
      data: [
        { type: 'telegram', label: '@mirsaidbek', url: 'https://t.me/mirsaidbek', icon: 'send', showInContact: true, showInFooter: true, sortOrder: 0 },
        { type: 'instagram', label: '@mirsaidbek', url: 'https://instagram.com/mirsaidbek', icon: 'instagram', showInContact: true, showInFooter: true, sortOrder: 1 },
        { type: 'linkedin', label: 'Mirsaidbek Turgunov', url: 'https://linkedin.com/in/mirsaidbek', icon: 'linkedin', showInContact: true, showInFooter: true, sortOrder: 2 },
        { type: 'phone', label: '+998 90 000 00 00', url: 'tel:+998900000000', icon: 'phone', showInContact: true, showInFooter: true, sortOrder: 3 },
        { type: 'github', label: 'github.com/mirsaidbek', url: 'https://github.com/mirsaidbek', icon: 'github', showInContact: true, showInFooter: true, sortOrder: 4 },
      ],
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
