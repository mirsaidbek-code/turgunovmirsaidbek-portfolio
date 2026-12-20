import * as crypto from 'crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  type ContactChannelDto,
  type ExperienceDto,
  type MediaAssetDto,
  type MessageDto,
  type ProfileDto,
  type ProjectDto,
  type SectionConfigDto,
  type ServiceDto,
  type TechnologyDto,
} from '@portfolio/shared';
import { getPublicPortfolio } from '@/lib/api';
import { isSupabaseConfigured, sbRest, sbStorageDelete, sbStorageUpload } from '@/lib/supabase-rest';

const TOKEN_SECRET = process.env.JWT_SECRET || 'portfolio-vercel-session-secret-key';
const COOKIE_NAME = 'access_token';

function revalidateAllPublic() {
  try {
    revalidateTag('portfolio');
    revalidatePath('/uz');
    revalidatePath('/ru');
    revalidatePath('/en');
  } catch {
    // ignore outside request context
  }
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
    typeof upstream.headers.getSetCookie === 'function' ? upstream.headers.getSetCookie() : [];
  for (const c of setCookies) resHeaders.append('set-cookie', c);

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

  // 1. If Render NestJS backend is configured, proxy directly to it
  const apiBase = process.env.API_INTERNAL_URL?.trim().replace(/\/$/, '');
  if (apiBase && !apiBase.includes('localhost:4000')) {
    return proxyToBackend(req, apiBase, subpath);
  }

  // 2. Otherwise use Supabase PostgreSQL + Storage directly
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { message: 'Supabase ulanmagan (Vercel Environment Variables ga SUPABASE_URL va SUPABASE_SERVICE_ROLE_KEY qo‘shing)' },
      { status: 503 },
    );
  }

  const method = req.method.toUpperCase();
  const now = new Date().toISOString();

  try {
    // --- HEALTH ---
    if (subpath === 'health' && method === 'GET') {
      await sbRest('Profile', { query: 'select=id&limit=1' });
      return NextResponse.json({ status: 'ok', db: 'supabase-connected', timestamp: now });
    }

    // --- PUBLIC ---
    if (subpath === 'public/portfolio' && method === 'GET') {
      return NextResponse.json(await getPublicPortfolio());
    }

    if (subpath === 'public/analytics' && method === 'POST') {
      const ua = req.headers.get('user-agent') || '';
      if (/bot|crawler|spider|curl|wget|lighthouse/i.test(ua)) {
        return NextResponse.json({ recorded: false });
      }
      const body = await req.json().catch(() => ({}));
      const today = now.slice(0, 10);
      const existing = await sbRest<Array<{ id: string; pageViews: number; projectClicks: number; cvDownloads: number }>>(
        'DailyStats',
        { query: `date=eq.${today}&limit=1` },
      );
      if (existing?.[0]) {
        const row = existing[0];
        await sbRest('DailyStats', {
          method: 'PATCH',
          query: `id=eq.${row.id}`,
          body: {
            pageViews: row.pageViews + (body.type === 'PAGE_VIEW' ? 1 : 0),
            projectClicks: row.projectClicks + (body.type === 'PROJECT_CLICK' ? 1 : 0),
            cvDownloads: row.cvDownloads + (body.type === 'CV_DOWNLOAD' ? 1 : 0),
            updatedAt: now,
          },
        });
      } else {
        await sbRest('DailyStats', {
          method: 'POST',
          body: {
            id: crypto.randomUUID(),
            date: today,
            pageViews: body.type === 'PAGE_VIEW' ? 1 : 0,
            projectClicks: body.type === 'PROJECT_CLICK' ? 1 : 0,
            cvDownloads: body.type === 'CV_DOWNLOAD' ? 1 : 0,
            updatedAt: now,
          },
        });
      }
      if (body.type === 'PROJECT_CLICK' && body.targetId) {
        const proj = await sbRest<Array<{ id: string; viewsCount: number }>>('Project', {
          query: `id=eq.${encodeURIComponent(String(body.targetId))}&select=id,viewsCount&limit=1`,
        }).catch(() => []);
        if (proj?.[0]) {
          await sbRest('Project', {
            method: 'PATCH',
            query: `id=eq.${encodeURIComponent(proj[0].id)}`,
            body: { viewsCount: (proj[0].viewsCount || 0) + 1, updatedAt: now },
          }).catch(() => null);
        }
      }
      return NextResponse.json({ recorded: true });
    }

    if (subpath === 'public/messages' && method === 'POST') {
      const body = await req.json().catch(() => ({}));
      if (body.website) return NextResponse.json({ message: 'Spam detected' }, { status: 400 });
      const created = await sbRest<MessageDto[]>('Message', {
        method: 'POST',
        prefer: 'return=representation',
        body: {
          id: crypto.randomUUID(),
          name: String(body.name || '').trim(),
          contact: String(body.contact || '').trim(),
          subject: body.subject ? String(body.subject).trim() : null,
          body: String(body.body || '').trim(),
          status: 'NEW',
          telegramSent: false,
          emailSent: false,
          createdAt: now,
          updatedAt: now,
        },
      });
      return NextResponse.json(created[0], { status: 201 });
    }

    // --- AUTH ---
    if (subpath === 'auth/login' && method === 'POST') {
      const body = await req.json().catch(() => ({}));
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      const expectedPassword = process.env.ADMIN_INITIAL_PASSWORD || 'Iphone2027';

      if (username !== 'admin' || password !== expectedPassword) {
        return NextResponse.json({ message: 'Login yoki parol noto‘g‘ri' }, { status: 401 });
      }

      const token = signToken(username);
      const res = NextResponse.json({
        user: { id: 'admin-1', username: 'admin', name: 'Mirsaidbek Admin', mustChangePassword: false },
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

    // --- PROTECTED ROUTES ---
    const user = verifyToken(req.cookies.get(COOKIE_NAME)?.value);
    if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    if (subpath === 'auth/me' && method === 'GET') {
      return NextResponse.json({
        id: user.sub,
        username: user.username,
        name: 'Mirsaidbek Admin',
        mustChangePassword: false,
      });
    }

    // --- ANALYTICS SUMMARY ---
    if (subpath === 'admin/analytics/summary' && method === 'GET') {
      const [daily, unread, projects, recentMessages] = await Promise.all([
        sbRest<Array<{ date: string; pageViews: number; projectClicks: number; cvDownloads: number }>>('DailyStats', {
          query: 'order=date.desc&limit=30',
        }),
        sbRest<Array<{ id: string }>>('Message', { query: 'status=eq.NEW&select=id' }),
        sbRest<Array<{ id: string }>>('Project', { query: 'select=id' }),
        sbRest<MessageDto[]>('Message', { query: 'order=createdAt.desc&limit=5' }),
      ]);
      const totals = (daily || []).reduce(
        (acc, d) => ({
          totalViews: acc.totalViews + d.pageViews,
          totalProjectClicks: acc.totalProjectClicks + d.projectClicks,
          totalCvDownloads: acc.totalCvDownloads + d.cvDownloads,
        }),
        { totalViews: 0, totalProjectClicks: 0, totalCvDownloads: 0 },
      );
      return NextResponse.json({
        ...totals,
        unreadMessages: unread?.length || 0,
        totalProjects: projects?.length || 0,
        daily: (daily || []).reverse(),
        recentMessages: recentMessages || [],
      });
    }

    // --- PROFILE ---
    if (subpath === 'admin/profile') {
      if (method === 'GET') {
        const rows = await sbRest<ProfileDto[]>('Profile', { query: 'id=eq.main&limit=1' });
        return NextResponse.json(rows[0] || null);
      }
      if (method === 'PUT') {
        const body = await req.json();
        const { id: _id, ...rest } = body;
        const rows = await sbRest<ProfileDto[]>('Profile', {
          method: 'PATCH',
          query: 'id=eq.main',
          prefer: 'return=representation',
          body: { ...rest, updatedAt: now },
        });
        revalidateAllPublic();
        return NextResponse.json(rows[0]);
      }
    }

    // --- GENERIC CRUD TABLES ---
    const crudMap: Record<string, string> = {
      technologies: 'Technology',
      experience: 'Experience',
      projects: 'Project',
      services: 'Service',
      contacts: 'ContactChannel',
    };

    const segs = subpath.split('/');
    if (segs[0] === 'admin' && crudMap[segs[1]]) {
      const table = crudMap[segs[1]];
      if (segs.length === 2) {
        if (method === 'GET') {
          return NextResponse.json(await sbRest(table, { query: 'order=sortOrder.asc' }));
        }
        if (method === 'POST') {
          const body = await req.json();
          const existing = await sbRest<Array<{ id: string }>>(table, { query: 'select=id' });
          const created = await sbRest<unknown[]>(table, {
            method: 'POST',
            prefer: 'return=representation',
            body: {
              id: crypto.randomUUID(),
              isVisible: true,
              sortOrder: existing?.length || 0,
              ...body,
              createdAt: now,
              updatedAt: now,
            },
          });
          revalidateAllPublic();
          return NextResponse.json(created[0], { status: 201 });
        }
      }
      if (segs[2] === 'reorder' && method === 'PATCH') {
        const { items } = await req.json();
        await Promise.all(
          items.map((item: { id: string; sortOrder: number }) =>
            sbRest(table, {
              method: 'PATCH',
              query: `id=eq.${encodeURIComponent(item.id)}`,
              body: { sortOrder: item.sortOrder, updatedAt: now },
            }),
          ),
        );
        revalidateAllPublic();
        return NextResponse.json({ ok: true });
      }
      if (segs[2]) {
        const id = encodeURIComponent(segs[2]);
        if (method === 'PATCH') {
          const body = await req.json();
          const updated = await sbRest<unknown[]>(table, {
            method: 'PATCH',
            query: `id=eq.${id}`,
            prefer: 'return=representation',
            body: { ...body, updatedAt: now },
          });
          revalidateAllPublic();
          return NextResponse.json(updated[0] || { ok: true });
        }
        if (method === 'DELETE') {
          await sbRest(table, { method: 'DELETE', query: `id=eq.${id}` });
          revalidateAllPublic();
          return NextResponse.json({ ok: true, id: segs[2] });
        }
      }
    }

    // --- MESSAGES ---
    if (subpath === 'admin/messages' && method === 'GET') {
      const status = req.nextUrl.searchParams.get('status');
      const query = status ? `status=eq.${encodeURIComponent(status)}&order=createdAt.desc` : 'order=createdAt.desc';
      return NextResponse.json(await sbRest<MessageDto[]>('Message', { query }));
    }
    if (subpath.startsWith('admin/messages/')) {
      const id = encodeURIComponent(segs[2]);
      if (method === 'PATCH') {
        const { status } = await req.json();
        await sbRest('Message', { method: 'PATCH', query: `id=eq.${id}`, body: { status, updatedAt: now } });
        return NextResponse.json({ ok: true });
      }
      if (method === 'DELETE') {
        await sbRest('Message', { method: 'DELETE', query: `id=eq.${id}` });
        return NextResponse.json({ ok: true, id: segs[2] });
      }
    }

    // --- MEDIA (SUPABASE STORAGE) ---
    if (subpath === 'admin/media') {
      if (method === 'GET') {
        return NextResponse.json(await sbRest<MediaAssetDto[]>('MediaAsset', { query: 'order=createdAt.desc' }));
      }
      if (method === 'POST') {
        const form = await req.formData();
        const file = form.get('file') as File | null;
        if (!file) return NextResponse.json({ message: 'File is required' }, { status: 400 });
        const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
        const storagePath = `uploads/${Date.now()}-${crypto.randomBytes(5).toString('hex')}.${ext}`;
        const buf = await file.arrayBuffer();
        const publicUrl = await sbStorageUpload(storagePath, buf, file.type || 'application/octet-stream');
        const created = await sbRest<MediaAssetDto[]>('MediaAsset', {
          method: 'POST',
          prefer: 'return=representation',
          body: {
            id: crypto.randomUUID(),
            fileName: file.name,
            storagePath,
            url: publicUrl,
            mimeType: file.type || 'application/octet-stream',
            sizeBytes: file.size,
            createdAt: now,
          },
        });
        return NextResponse.json(created[0], { status: 201 });
      }
    }
    if (subpath === 'admin/media/orphans' && method === 'DELETE') {
      const [assets, profiles, projects, exps] = await Promise.all([
        sbRest<MediaAssetDto[]>('MediaAsset'),
        sbRest<ProfileDto[]>('Profile', { query: 'select=logoUrl,portraitUrl,cvUrl' }),
        sbRest<ProjectDto[]>('Project', { query: 'select=imageUrl' }),
        sbRest<ExperienceDto[]>('Experience', { query: 'select=companyLogoUrl' }),
      ]);
      const used = new Set<string>();
      for (const p of profiles || []) {
        if (p.logoUrl) used.add(p.logoUrl);
        if (p.portraitUrl) used.add(p.portraitUrl);
        if (p.cvUrl) used.add(p.cvUrl);
      }
      for (const p of projects || []) if (p.imageUrl) used.add(p.imageUrl);
      for (const e of exps || []) if (e.companyLogoUrl) used.add(e.companyLogoUrl);

      const orphans = (assets || []).filter((a) => !used.has(a.url));
      if (orphans.length) {
        await sbStorageDelete(orphans.map((o) => o.storagePath));
        for (const o of orphans) {
          await sbRest('MediaAsset', { method: 'DELETE', query: `id=eq.${encodeURIComponent(o.id)}` });
        }
      }
      return NextResponse.json({ deletedCount: orphans.length, deletedIds: orphans.map((o) => o.id) });
    }
    if (subpath.startsWith('admin/media/') && method === 'DELETE') {
      const id = encodeURIComponent(segs[2]);
      const rows = await sbRest<MediaAssetDto[]>('MediaAsset', { query: `id=eq.${id}&limit=1` });
      if (rows?.[0]) {
        await sbStorageDelete([rows[0].storagePath]);
        await sbRest('MediaAsset', { method: 'DELETE', query: `id=eq.${id}` });
      }
      return NextResponse.json({ ok: true, id: segs[2] });
    }

    // --- TRANSLATIONS ---
    if (subpath === 'admin/translations') {
      if (method === 'GET') {
        return NextResponse.json(await sbRest('UiTranslation', { query: 'order=group.asc,key.asc' }));
      }
      if (method === 'PUT') {
        const { items } = await req.json();
        await Promise.all(
          items.map((item: { key: string; group?: string; value: unknown }) =>
            sbRest('UiTranslation', {
              method: 'PATCH',
              query: `key=eq.${encodeURIComponent(item.key)}`,
              body: { value: item.value, updatedAt: now },
            }),
          ),
        );
        revalidateAllPublic();
        return NextResponse.json(await sbRest('UiTranslation', { query: 'order=group.asc,key.asc' }));
      }
    }

    // --- SECTIONS ---
    if (subpath === 'admin/sections') {
      if (method === 'GET') {
        return NextResponse.json(await sbRest<SectionConfigDto[]>('SectionConfig', { query: 'order=sortOrder.asc' }));
      }
      if (method === 'PUT') {
        const { items } = await req.json();
        await Promise.all(
          items.map((s: { key: string; isVisible: boolean; sortOrder: number }) =>
            sbRest('SectionConfig', {
              method: 'PATCH',
              query: `key=eq.${encodeURIComponent(s.key)}`,
              body: { isVisible: s.isVisible, sortOrder: s.sortOrder, updatedAt: now },
            }),
          ),
        );
        revalidateAllPublic();
        return NextResponse.json(await sbRest<SectionConfigDto[]>('SectionConfig', { query: 'order=sortOrder.asc' }));
      }
    }

    // --- THEME ---
    if (subpath === 'admin/theme') {
      if (method === 'GET') return NextResponse.json(await sbRest('ThemeConfig'));
      if (method === 'PUT') {
        const { mode, variables } = await req.json();
        await sbRest('ThemeConfig', {
          method: 'PATCH',
          query: `mode=eq.${encodeURIComponent(mode)}`,
          body: { variables, updatedAt: now },
        });
        revalidateAllPublic();
        return NextResponse.json({ mode, variables });
      }
    }
    if (subpath === 'admin/theme/reset' && method === 'POST') {
      await Promise.all([
        sbRest('ThemeConfig', { method: 'PATCH', query: 'mode=eq.light', body: { variables: DEFAULT_LIGHT_THEME, updatedAt: now } }),
        sbRest('ThemeConfig', { method: 'PATCH', query: 'mode=eq.dark', body: { variables: DEFAULT_DARK_THEME, updatedAt: now } }),
      ]);
      revalidateAllPublic();
      return NextResponse.json(await sbRest('ThemeConfig'));
    }

    // --- SETTINGS ---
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
        const rows = await sbRest<unknown[]>('SiteSettings', { query: 'id=eq.main&limit=1' });
        return NextResponse.json({ settings: rows[0], integrations: emptyIntegrations });
      }
      if (method === 'PUT') {
        const body = await req.json();
        const rows = await sbRest<unknown[]>('SiteSettings', {
          method: 'PATCH',
          query: 'id=eq.main',
          prefer: 'return=representation',
          body: {
            ...(body.seoTitle ? { seoTitle: body.seoTitle } : {}),
            ...(body.seoDescription ? { seoDescription: body.seoDescription } : {}),
            ...(body.ogImageUrl !== undefined ? { ogImageUrl: body.ogImageUrl } : {}),
            ...(body.faviconUrl !== undefined ? { faviconUrl: body.faviconUrl } : {}),
            ...(body.footerYear ? { footerYear: body.footerYear } : {}),
            ...(body.techSliderSpeed ? { techSliderSpeed: body.techSliderSpeed } : {}),
            updatedAt: now,
          },
        });
        revalidateAllPublic();
        return NextResponse.json({ settings: rows[0], integrations: emptyIntegrations });
      }
    }

    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  } catch (err) {
    return NextResponse.json(
      { message: (err as Error).message || 'Internal error' },
      { status: 500 },
    );
  }
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
