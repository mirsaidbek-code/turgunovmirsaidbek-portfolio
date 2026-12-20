import * as crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  type MessageDto,
  type MediaAssetDto,
  type PublicPortfolioResponse,
} from '@portfolio/shared';
import { FALLBACK_PORTFOLIO } from '@/lib/fallback-data';

const TOKEN_SECRET = process.env.JWT_SECRET || 'portfolio-vercel-fallback-secret-key';
const COOKIE_NAME = 'access_token';

interface InMemoryState {
  adminPassword: string;
  mustChangePassword: boolean;
  portfolio: PublicPortfolioResponse;
  messages: MessageDto[];
  media: MediaAssetDto[];
  dailyViews: number;
  projectClicks: number;
  cvDownloads: number;
}

const globalForState = globalThis as unknown as { __portfolioFallbackState?: InMemoryState };

function getState(): InMemoryState {
  if (!globalForState.__portfolioFallbackState) {
    globalForState.__portfolioFallbackState = {
      adminPassword: process.env.ADMIN_INITIAL_PASSWORD || 'Iphone2027',
      mustChangePassword: false,
      portfolio: JSON.parse(JSON.stringify(FALLBACK_PORTFOLIO)) as PublicPortfolioResponse,
      messages: [],
      media: [],
      dailyViews: 1,
      projectClicks: 0,
      cvDownloads: 0,
    };
  }
  return globalForState.__portfolioFallbackState;
}

function signToken(username: string): string {
  const payload = Buffer.from(JSON.stringify({ sub: 'admin-1', username, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): { sub: string; username: string } | null {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

async function proxyToBackend(req: NextRequest, apiBase: string, subpath: string) {
  const targetUrl = `${apiBase}/api/v1/${subpath}${req.nextUrl.search}`;
  const headers = new Headers();
  const contentType = req.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  const cookie = req.headers.get('cookie');
  if (cookie) headers.set('cookie', cookie);
  const auth = req.headers.get('authorization');
  if (auth) headers.set('authorization', auth);
  const ua = req.headers.get('user-agent');
  if (ua) headers.set('user-agent', ua);

  const hasBody = !['GET', 'HEAD'].includes(req.method);
  const body = hasBody ? await req.arrayBuffer() : undefined;

  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers,
    body,
    redirect: 'manual',
  });

  const resHeaders = new Headers();
  const upstreamType = upstream.headers.get('content-type');
  if (upstreamType) resHeaders.set('content-type', upstreamType);

  const setCookies =
    typeof upstream.headers.getSetCookie === 'function'
      ? upstream.headers.getSetCookie()
      : [];
  for (const c of setCookies) {
    resHeaders.append('set-cookie', c);
  }

  return new NextResponse(await upstream.arrayBuffer(), {
    status: upstream.status,
    headers: resHeaders,
  });
}

async function handleRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const subpath = (path || []).join('/');

  // If real NestJS backend URL is configured, proxy transparently to it
  const apiBase = process.env.API_INTERNAL_URL?.trim().replace(/\/$/, '');
  if (apiBase && !apiBase.includes('localhost:4000')) {
    return proxyToBackend(req, apiBase, subpath);
  }

  const state = getState();
  const method = req.method.toUpperCase();

  // --- HEALTH ---
  if (subpath === 'health' && method === 'GET') {
    return NextResponse.json({
      status: 'ok',
      mode: 'vercel-fallback',
      timestamp: new Date().toISOString(),
    });
  }

  // --- PUBLIC ---
  if (subpath === 'public/portfolio' && method === 'GET') {
    return NextResponse.json(state.portfolio);
  }

  if (subpath === 'public/analytics' && method === 'POST') {
    const body = await req.json().catch(() => ({}));
    if (body.type === 'PAGE_VIEW') state.dailyViews += 1;
    if (body.type === 'PROJECT_CLICK') state.projectClicks += 1;
    if (body.type === 'CV_DOWNLOAD') state.cvDownloads += 1;
    return NextResponse.json({ recorded: true });
  }

  if (subpath === 'public/messages' && method === 'POST') {
    const body = await req.json().catch(() => ({}));
    if (body.website) {
      return NextResponse.json({ message: 'Spam detected' }, { status: 400 });
    }
    const msg: MessageDto = {
      id: `m-${Date.now()}`,
      name: String(body.name || '').trim(),
      contact: String(body.contact || '').trim(),
      subject: body.subject ? String(body.subject).trim() : null,
      body: String(body.body || '').trim(),
      status: 'NEW',
      telegramSent: false,
      emailSent: false,
      notificationError: 'Render + Supabase backend ulanmagan (demo rejim)',
      createdAt: new Date().toISOString(),
    };
    state.messages.unshift(msg);
    return NextResponse.json({ id: msg.id, status: msg.status, createdAt: msg.createdAt }, { status: 201 });
  }

  // --- AUTH ---
  if (subpath === 'auth/login' && method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    if (username !== 'admin' || password !== state.adminPassword) {
      return NextResponse.json({ message: 'Login yoki parol noto‘g‘ri' }, { status: 401 });
    }

    const token = signToken(username);
    const res = NextResponse.json({
      user: {
        id: 'admin-1',
        username: 'admin',
        name: 'Mirsaidbek Admin',
        mustChangePassword: state.mustChangePassword,
      },
    });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  }

  if (subpath === 'auth/logout' && method === 'POST') {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(COOKIE_NAME);
    return res;
  }

  // Protected Auth + Admin routes
  const user = verifyToken(req.cookies.get(COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  if (subpath === 'auth/me' && method === 'GET') {
    return NextResponse.json({
      id: user.sub,
      username: user.username,
      name: 'Mirsaidbek Admin',
      mustChangePassword: state.mustChangePassword,
    });
  }

  if ((subpath === 'auth/change-password' || subpath === 'auth/password') && method === 'PATCH') {
    const body = await req.json().catch(() => ({}));
    if (body.currentPassword !== state.adminPassword) {
      return NextResponse.json({ message: 'Joriy parol noto‘g‘ri' }, { status: 400 });
    }
    state.adminPassword = String(body.newPassword);
    state.mustChangePassword = false;
    return NextResponse.json({ ok: true, mustChangePassword: false });
  }

  // --- ADMIN ANALYTICS ---
  if (subpath === 'admin/analytics/summary' && method === 'GET') {
    const today = new Date().toISOString().slice(0, 10);
    return NextResponse.json({
      totalViews: state.dailyViews,
      totalProjectClicks: state.projectClicks,
      totalCvDownloads: state.cvDownloads,
      unreadMessages: state.messages.filter((m) => m.status === 'NEW').length,
      totalProjects: state.portfolio.projects.length,
      daily: [
        {
          date: today,
          pageViews: state.dailyViews,
          projectClicks: state.projectClicks,
          cvDownloads: state.cvDownloads,
        },
      ],
      recentMessages: state.messages.slice(0, 5),
    });
  }

  // --- ADMIN PROFILE ---
  if (subpath === 'admin/profile') {
    if (method === 'GET') return NextResponse.json(state.portfolio.profile);
    if (method === 'PUT') {
      const body = await req.json();
      state.portfolio.profile = { ...state.portfolio.profile, ...body };
      return NextResponse.json(state.portfolio.profile);
    }
  }

  // --- ADMIN TECHNOLOGIES ---
  if (subpath === 'admin/technologies') {
    if (method === 'GET') return NextResponse.json(state.portfolio.technologies);
    if (method === 'POST') {
      const body = await req.json();
      const created = {
        id: `tech-${Date.now()}`,
        isVisible: true,
        sortOrder: state.portfolio.technologies.length,
        category: null,
        ...body,
      };
      state.portfolio.technologies.push(created);
      return NextResponse.json(created, { status: 201 });
    }
  }
  if (subpath === 'admin/technologies/reorder' && method === 'PATCH') {
    const { items } = await req.json();
    const order = new Map<string, number>(items.map((i: { id: string; sortOrder: number }) => [i.id, i.sortOrder]));
    state.portfolio.technologies.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    return NextResponse.json({ ok: true });
  }
  if (subpath.startsWith('admin/technologies/')) {
    const id = subpath.split('/')[2];
    if (method === 'PATCH') {
      const body = await req.json();
      state.portfolio.technologies = state.portfolio.technologies.map((x) =>
        x.id === id ? { ...x, ...body } : x,
      );
      return NextResponse.json({ ok: true });
    }
    if (method === 'DELETE') {
      state.portfolio.technologies = state.portfolio.technologies.filter((x) => x.id !== id);
      return NextResponse.json({ ok: true, id });
    }
  }

  // --- ADMIN EXPERIENCE ---
  if (subpath === 'admin/experience') {
    if (method === 'GET') return NextResponse.json(state.portfolio.experiences);
    if (method === 'POST') {
      const body = await req.json();
      const created = {
        id: `exp-${Date.now()}`,
        isVisible: true,
        sortOrder: state.portfolio.experiences.length,
        tags: [],
        ...body,
      };
      state.portfolio.experiences.push(created);
      return NextResponse.json(created, { status: 201 });
    }
  }
  if (subpath === 'admin/experience/reorder' && method === 'PATCH') {
    const { items } = await req.json();
    const order = new Map<string, number>(items.map((i: { id: string; sortOrder: number }) => [i.id, i.sortOrder]));
    state.portfolio.experiences.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    return NextResponse.json({ ok: true });
  }
  if (subpath.startsWith('admin/experience/')) {
    const id = subpath.split('/')[2];
    if (method === 'DELETE') {
      state.portfolio.experiences = state.portfolio.experiences.filter((x) => x.id !== id);
      return NextResponse.json({ ok: true, id });
    }
  }

  // --- ADMIN PROJECTS ---
  if (subpath === 'admin/projects') {
    if (method === 'GET') return NextResponse.json(state.portfolio.projects);
    if (method === 'POST') {
      const body = await req.json();
      const created = {
        id: `proj-${Date.now()}`,
        viewsCount: 0,
        isFeatured: false,
        isVisible: true,
        sortOrder: state.portfolio.projects.length,
        tags: [],
        gradient: 'linear-gradient(135deg, #091747 0%, #2563EB 100%)',
        ...body,
      };
      state.portfolio.projects.push(created);
      return NextResponse.json(created, { status: 201 });
    }
  }
  if (subpath === 'admin/projects/reorder' && method === 'PATCH') {
    const { items } = await req.json();
    const order = new Map<string, number>(items.map((i: { id: string; sortOrder: number }) => [i.id, i.sortOrder]));
    state.portfolio.projects.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    return NextResponse.json({ ok: true });
  }
  if (subpath.startsWith('admin/projects/')) {
    const id = subpath.split('/')[2];
    if (method === 'PATCH') {
      const body = await req.json();
      state.portfolio.projects = state.portfolio.projects.map((x) =>
        x.id === id ? { ...x, ...body } : x,
      );
      return NextResponse.json({ ok: true });
    }
    if (method === 'DELETE') {
      state.portfolio.projects = state.portfolio.projects.filter((x) => x.id !== id);
      return NextResponse.json({ ok: true, id });
    }
  }

  // --- ADMIN SERVICES ---
  if (subpath === 'admin/services') {
    if (method === 'GET') return NextResponse.json(state.portfolio.services);
    if (method === 'POST') {
      const body = await req.json();
      const created = {
        id: `srv-${Date.now()}`,
        isVisible: true,
        sortOrder: state.portfolio.services.length,
        ...body,
      };
      state.portfolio.services.push(created);
      return NextResponse.json(created, { status: 201 });
    }
  }
  if (subpath === 'admin/services/reorder' && method === 'PATCH') {
    const { items } = await req.json();
    const order = new Map<string, number>(items.map((i: { id: string; sortOrder: number }) => [i.id, i.sortOrder]));
    state.portfolio.services.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    return NextResponse.json({ ok: true });
  }
  if (subpath.startsWith('admin/services/')) {
    const id = subpath.split('/')[2];
    if (method === 'DELETE') {
      state.portfolio.services = state.portfolio.services.filter((x) => x.id !== id);
      return NextResponse.json({ ok: true, id });
    }
  }

  // --- ADMIN CONTACTS ---
  if (subpath === 'admin/contacts') {
    if (method === 'GET') return NextResponse.json(state.portfolio.contacts);
    if (method === 'POST') {
      const body = await req.json();
      const created = {
        id: `cnt-${Date.now()}`,
        showInContact: true,
        showInFooter: true,
        isVisible: true,
        sortOrder: state.portfolio.contacts.length,
        ...body,
      };
      state.portfolio.contacts.push(created);
      return NextResponse.json(created, { status: 201 });
    }
  }
  if (subpath === 'admin/contacts/reorder' && method === 'PATCH') {
    const { items } = await req.json();
    const order = new Map<string, number>(items.map((i: { id: string; sortOrder: number }) => [i.id, i.sortOrder]));
    state.portfolio.contacts.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    return NextResponse.json({ ok: true });
  }
  if (subpath.startsWith('admin/contacts/')) {
    const id = subpath.split('/')[2];
    if (method === 'DELETE') {
      state.portfolio.contacts = state.portfolio.contacts.filter((x) => x.id !== id);
      return NextResponse.json({ ok: true, id });
    }
  }

  // --- ADMIN MESSAGES ---
  if (subpath === 'admin/messages' && method === 'GET') {
    return NextResponse.json(state.messages);
  }
  if (subpath.startsWith('admin/messages/')) {
    const parts = subpath.split('/');
    const id = parts[2];
    if (parts[3] === 'retry' && method === 'POST') {
      return NextResponse.json({ id, telegramSent: false, emailSent: false, notificationError: 'Connect Render + Supabase backend for Telegram/Email' });
    }
    if (method === 'PATCH') {
      const { status } = await req.json();
      state.messages = state.messages.map((m) => (m.id === id ? { ...m, status } : m));
      return NextResponse.json({ ok: true });
    }
    if (method === 'DELETE') {
      state.messages = state.messages.filter((m) => m.id !== id);
      return NextResponse.json({ ok: true, id });
    }
  }

  // --- ADMIN MEDIA ---
  if (subpath === 'admin/media') {
    if (method === 'GET') return NextResponse.json(state.media);
    if (method === 'POST') {
      return NextResponse.json(
        { message: 'Fayl yuklash uchun Render + Supabase Storage ulang (URL orqali rasm qo‘yish hozir ham ishlaydi)' },
        { status: 400 },
      );
    }
  }
  if (subpath === 'admin/media/orphans' && method === 'DELETE') {
    return NextResponse.json({ deletedCount: 0, deletedIds: [] });
  }

  // --- ADMIN TRANSLATIONS ---
  if (subpath === 'admin/translations') {
    if (method === 'GET') {
      return NextResponse.json(
        Object.entries(state.portfolio.translations).map(([key, value]) => ({
          id: key,
          key,
          group: key.split('.')[0] || 'general',
          value,
        })),
      );
    }
    if (method === 'PUT') {
      const { items } = await req.json();
      for (const item of items) {
        state.portfolio.translations[item.key] = item.value;
      }
      return NextResponse.json(
        Object.entries(state.portfolio.translations).map(([key, value]) => ({
          id: key,
          key,
          group: key.split('.')[0] || 'general',
          value,
        })),
      );
    }
  }

  // --- ADMIN SECTIONS ---
  if (subpath === 'admin/sections') {
    if (method === 'GET') return NextResponse.json(state.portfolio.sections);
    if (method === 'PUT') {
      const { items } = await req.json();
      state.portfolio.sections = items.map((s: { key: string; isVisible: boolean; sortOrder: number }, idx: number) => ({
        id: `sec-${idx}`,
        ...s,
      }));
      return NextResponse.json(state.portfolio.sections);
    }
  }

  // --- ADMIN THEME ---
  if (subpath === 'admin/theme') {
    if (method === 'GET') {
      return NextResponse.json([
        { mode: 'light', variables: state.portfolio.themes.light },
        { mode: 'dark', variables: state.portfolio.themes.dark },
      ]);
    }
    if (method === 'PUT') {
      const { mode, variables } = await req.json();
      if (mode === 'light' || mode === 'dark') {
        state.portfolio.themes[mode as 'light' | 'dark'] = variables;
      }
      return NextResponse.json({ mode, variables });
    }
  }
  if (subpath === 'admin/theme/reset' && method === 'POST') {
    state.portfolio.themes = { light: { ...DEFAULT_LIGHT_THEME }, dark: { ...DEFAULT_DARK_THEME } };
    return NextResponse.json([
      { mode: 'light', variables: state.portfolio.themes.light },
      { mode: 'dark', variables: state.portfolio.themes.dark },
    ]);
  }

  // --- ADMIN SETTINGS ---
  if (subpath === 'admin/settings') {
    const emptyIntegrations = {
      TELEGRAM_BOT_TOKEN: { isConfigured: false, masked: null },
      TELEGRAM_CHAT_ID: { isConfigured: false, masked: null },
      SMTP_HOST: { isConfigured: false, masked: null },
      SMTP_PORT: { isConfigured: false, masked: null },
      SMTP_USER: { isConfigured: false, masked: null },
      SMTP_PASS: { isConfigured: false, masked: null },
      NOTIFICATION_EMAIL: { isConfigured: false, masked: null },
    };
    if (method === 'GET') {
      return NextResponse.json({ settings: state.portfolio.settings, integrations: emptyIntegrations });
    }
    if (method === 'PUT') {
      const body = await req.json();
      state.portfolio.settings = {
        ...state.portfolio.settings,
        ...(body.seoTitle ? { seoTitle: body.seoTitle } : {}),
        ...(body.seoDescription ? { seoDescription: body.seoDescription } : {}),
        ...(body.ogImageUrl !== undefined ? { ogImageUrl: body.ogImageUrl } : {}),
        ...(body.faviconUrl !== undefined ? { faviconUrl: body.faviconUrl } : {}),
        ...(body.footerYear ? { footerYear: body.footerYear } : {}),
        ...(body.techSliderSpeed ? { techSliderSpeed: body.techSliderSpeed } : {}),
      };
      return NextResponse.json({ settings: state.portfolio.settings, integrations: emptyIntegrations });
    }
  }
  if (subpath === 'admin/settings/test-notification' && method === 'POST') {
    return NextResponse.json({
      telegramSent: false,
      emailSent: false,
      notificationError: 'Telegram/Email uchun Render + Supabase backend ulang',
    });
  }

  return NextResponse.json({ message: 'Not found' }, { status: 404 });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
