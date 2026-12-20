import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { RevalidateService } from '../src/common/revalidate.service';
import { PrismaService } from '../src/prisma/prisma.service';

describe('API Integration & Security (Supertest)', () => {
  let app: INestApplication;
  let revalidateMock: jest.Mock;
  let adminPasswordHash: string;

  const prismaMock = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    adminUser: {
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue({}),
    },
    profile: { findUnique: jest.fn().mockResolvedValue({ id: 'main', brandName: 'MIRSAIDBEK' }) },
    technology: { findMany: jest.fn().mockResolvedValue([]) },
    experience: { findMany: jest.fn().mockResolvedValue([]) },
    project: {
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
      create: jest.fn().mockResolvedValue({ id: 'p1', slug: 'demo', title: { uz: 'Demo' } }),
      update: jest.fn().mockResolvedValue({ id: 'p1', sortOrder: 1 }),
    },
    service: { findMany: jest.fn().mockResolvedValue([]) },
    contactChannel: { findMany: jest.fn().mockResolvedValue([]) },
    uiTranslation: { findMany: jest.fn().mockResolvedValue([]) },
    sectionConfig: { findMany: jest.fn().mockResolvedValue([]) },
    themeConfig: { findMany: jest.fn().mockResolvedValue([]) },
    siteSettings: {
      findUnique: jest.fn().mockResolvedValue({
        seoTitle: { uz: 'Test' },
        seoDescription: { uz: 'Desc' },
        ogImageUrl: null,
        faviconUrl: null,
        footerYear: '2026',
        footerEdition: 'Royal',
        techSliderSpeed: 36,
      }),
    },
    integrationSecret: { findUnique: jest.fn().mockResolvedValue(null), findMany: jest.fn().mockResolvedValue([]) },
    message: {
      create: jest.fn().mockResolvedValue({
        id: 'm1',
        name: 'Ali',
        contact: '@ali',
        subject: 'Hi',
        body: 'Hello world',
        status: 'NEW',
        createdAt: new Date(),
      }),
      findUnique: jest.fn().mockResolvedValue({
        id: 'm1',
        name: 'Ali',
        contact: '@ali',
        subject: 'Hi',
        body: 'Hello world',
      }),
      update: jest.fn().mockResolvedValue({}),
    },
  };

  beforeAll(async () => {
    adminPasswordHash = await bcrypt.hash('admin', 4);
    prismaMock.adminUser.findUnique.mockImplementation(({ where }: { where: { username?: string; id?: string } }) => {
      if (where.username === 'admin' || where.id === 'admin-1') {
        return Promise.resolve({
          id: 'admin-1',
          username: 'admin',
          name: 'Admin',
          passwordHash: adminPasswordHash,
          mustChangePassword: true,
          refreshTokenHash: null,
        });
      }
      return Promise.resolve(null);
    });

    revalidateMock = jest.fn().mockResolvedValue(true);

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideProvider(RevalidateService)
      .useValue({ revalidatePortfolio: revalidateMock })
      .compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health executes SELECT 1 and returns 200', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('connected');
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  it('GET /api/v1/public/portfolio never leaks secrets or admin credentials', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/public/portfolio').expect(200);
    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain('passwordHash');
    expect(serialized).not.toContain('telegramBotToken');
    expect(serialized).not.toContain('encryptedValue');
  });

  it('rejects unauthenticated requests to /api/v1/admin/* with 401', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/projects').expect(401);
  });

  it('rejects honeypot spam on POST /api/v1/public/messages with 400', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/public/messages')
      .send({
        name: 'Bot',
        contact: 'bot@spam.com',
        body: 'Buy crypto now!',
        website: 'http://spam.example.com',
      })
      .expect(400);
  });

  it('accepts valid public message and returns 201 immediately', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/public/messages')
      .send({
        name: 'Ali',
        contact: '@ali',
        subject: 'Loyiha',
        body: 'Salom, menga sayt kerak.',
      })
      .expect(201);
    expect(res.body.id).toBe('m1');
  });

  it('logs in via HttpOnly cookie, runs CRUD + reorder + ISR revalidate, and enforces login rate-limit (429)', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'admin' })
      .expect(200);

    const cookies = loginRes.headers['set-cookie'] as unknown as string[];
    expect(cookies.some((c) => c.startsWith('access_token=') && c.includes('HttpOnly'))).toBe(true);
    expect(loginRes.body.user.mustChangePassword).toBe(true);

    // Create project with cookie -> triggers ISR revalidate
    await request(app.getHttpServer())
      .post('/api/v1/admin/projects')
      .set('Cookie', cookies)
      .send({ slug: 'demo', title: { uz: 'Demo' }, description: { uz: 'Test desc' } })
      .expect(201);
    expect(revalidateMock).toHaveBeenCalled();

    // Reorder project
    await request(app.getHttpServer())
      .patch('/api/v1/admin/projects/reorder')
      .set('Cookie', cookies)
      .send({ items: [{ id: 'p1', sortOrder: 1 }] })
      .expect(200);

    // Retry notification endpoint
    await request(app.getHttpServer())
      .post('/api/v1/admin/messages/m1/retry')
      .set('Cookie', cookies)
      .expect(201);

    // Trigger brute-force rate limit (limit is 5/min; 1 already used above)
    for (let i = 0; i < 4; i++) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ username: 'admin', password: 'wrong' });
    }
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'wrong' })
      .expect(429);
  });
});
