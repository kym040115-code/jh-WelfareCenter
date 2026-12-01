import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_SITE_DATA } from './src/data/defaultSiteData.ts';
import type { InquiryItem, PostItem, SiteData } from './src/types/cms.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'cms-store.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface AdminCredential {
  email: string;
  passwordHash: string;
  salt: string;
  claimedAt: string;
}

interface CmsStore {
  siteData: SiteData;
  inquiries: InquiryItem[];
  adminCredential: AdminCredential | null;
}

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function createInitialStore(): CmsStore {
  return {
    siteData: structuredClone(DEFAULT_SITE_DATA),
    inquiries: [
      {
        id: 'inq-sample-1',
        name: '박영희 보호자',
        phone: '010-4821-7390',
        serviceType: '주야간보호센터',
        message: '어머니(82세, 장기요양 4등급) 문산읍 당동리 거주 중입니다. 오전 송영 가능 시간과 프로그램 상담 요청드립니다.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: '대기중',
        adminNote: '',
      },
      {
        id: 'inq-sample-2',
        name: '이철수 보호자',
        phone: '010-9104-2281',
        serviceType: '복지용구',
        message: '아버지 전동침대 대여 및 미끄럼 방지 목욕의자 본인부담금 안내 부탁드립니다.',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        status: '상담완료',
        adminNote: '유선 상담 완료 · 3모터 전동침대 및 목욕의자 설치 일정 안내함',
      },
    ],
    adminCredential: null,
  };
}

function readStore(): CmsStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createInitialStore();
      writeStore(initial);
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CmsStore>;
    const initial = createInitialStore();
    return {
      siteData: {
        ...initial.siteData,
        ...(parsed.siteData ?? {}),
        siteInfo: { ...initial.siteData.siteInfo, ...(parsed.siteData?.siteInfo ?? {}) },
        theme: { ...initial.siteData.theme, ...(parsed.siteData?.theme ?? {}) },
        hero: { ...initial.siteData.hero, ...(parsed.siteData?.hero ?? {}) },
        about: { ...initial.siteData.about, ...(parsed.siteData?.about ?? {}) },
        seo: { ...initial.siteData.seo, ...(parsed.siteData?.seo ?? {}) },
        social: { ...initial.siteData.social, ...(parsed.siteData?.social ?? {}) },
        visibility: { ...initial.siteData.visibility, ...(parsed.siteData?.visibility ?? {}) },
        services: Array.isArray(parsed.siteData?.services) ? parsed.siteData.services : initial.siteData.services,
        programs: Array.isArray(parsed.siteData?.programs) ? parsed.siteData.programs : initial.siteData.programs,
        equipments: Array.isArray(parsed.siteData?.equipments) ? parsed.siteData.equipments : initial.siteData.equipments,
        posts: Array.isArray(parsed.siteData?.posts) ? parsed.siteData.posts : initial.siteData.posts,
      },
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : initial.inquiries,
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch {
    const fallback = createInitialStore();
    writeStore(fallback);
    return fallback;
  }
}

function writeStore(store: CmsStore): void {
  const tempPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signSessionToken(email: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ email, expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySessionToken(token: string): { email: string; expiresAt: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!timingSafeTextEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      expiresAt?: number;
    };
    if (!parsed.email || typeof parsed.expiresAt !== 'number' || parsed.expiresAt < Date.now()) {
      return null;
    }
    return { email: parsed.email, expiresAt: parsed.expiresAt };
  } catch {
    return null;
  }
}

function sanitizeSafeUrl(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function sanitizeText(value: unknown, maxLength = 2000, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLength);
}

interface AuthenticatedRequest extends Request {
  adminEmail?: string;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: '관리자 인증이 필요합니다.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: '세션이 만료되었거나 유효하지 않습니다. 다시 로그인해 주세요.' });
    return;
  }
  req.adminEmail = session.email;
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Serve safely uploaded images with path confinement
  app.get('/uploads/:filename', (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/i.test(rawName)) {
      res.status(404).end();
      return;
    }
    const resolvedPath = path.resolve(UPLOADS_DIR, rawName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).end();
      return;
    }
    res.sendFile(resolvedPath);
  });

  // Public site read
  app.get('/api/site', (_req, res) => {
    const store = readStore();
    res.json(store.siteData);
  });

  // Admin status
  app.get('/api/admin/status', (_req, res) => {
    const store = readStore();
    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || '').trim();
    const usingEnvSecret = envPassword.length > 0;
    const configured = usingEnvSecret || store.adminCredential !== null;
    const claimedEmailHint = store.adminCredential?.email || envEmail || 'kym040115@gmail.com';
    res.json({ configured, usingEnvSecret, claimedEmailHint });
  });

  // First-run admin claim/setup route (locked once claimed or when ADMIN_PASSWORD env is set)
  app.post('/api/admin/setup', (req, res) => {
    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPassword.length > 0) {
      res.status(403).json({ error: '환경 변수로 관리자 비밀번호가 이미 설정되어 있습니다.' });
      return;
    }
    const store = readStore();
    if (store.adminCredential !== null) {
      res.status(409).json({ error: '관리자 계정이 이미 등록되어 있습니다. 로그인해 주세요.' });
      return;
    }

    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: '올바른 관리자 이메일을 입력해 주세요.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: '비밀번호는 6자 이상 128자 이하로 설정해 주세요.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);

    store.adminCredential = {
      email,
      passwordHash,
      salt,
      claimedAt: new Date().toISOString(),
    };
    writeStore(store);

    const { token, expiresAt } = signSessionToken(email);
    res.status(201).json({ token, email, expiresAt });
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const store = readStore();
    const emailInput = sanitizeText(req.body?.email, 160).toLowerCase();
    const passwordInput = typeof req.body?.password === 'string' ? req.body.password : '';

    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

    if (envPassword.length > 0) {
      const expectedEmail = envEmail || store.adminCredential?.email || 'kym040115@gmail.com';
      if (!timingSafeTextEqual(emailInput, expectedEmail) || !timingSafeTextEqual(passwordInput, envPassword)) {
        res.status(401).json({ error: '이메일 또는 비밀번호가 일치하지 않습니다.' });
        return;
      }
      const { token, expiresAt } = signSessionToken(expectedEmail);
      res.json({ token, email: expectedEmail, expiresAt });
      return;
    }

    if (!store.adminCredential) {
      res.status(400).json({ error: '초기 관리자 비밀번호 설정이 필요합니다.' });
      return;
    }

    const candidateHash = hashPassword(passwordInput, store.adminCredential.salt);
    if (
      !timingSafeTextEqual(emailInput, store.adminCredential.email) ||
      !timingSafeTextEqual(candidateHash, store.adminCredential.passwordHash)
    ) {
      res.status(401).json({ error: '이메일 또는 비밀번호가 일치하지 않습니다.' });
      return;
    }

    const { token, expiresAt } = signSessionToken(store.adminCredential.email);
    res.json({ token, email: store.adminCredential.email, expiresAt });
  });

  // Change admin credentials when authenticated (and not overridden by env)
  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    if ((process.env.ADMIN_PASSWORD || '').trim().length > 0) {
      res.status(403).json({ error: '환경 변수(ADMIN_PASSWORD)로 잠금 설정되어 있어 대시보드에서 변경할 수 없습니다.' });
      return;
    }
    const store = readStore();
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const newEmail = sanitizeText(req.body?.newEmail, 160).toLowerCase();

    if (!store.adminCredential) {
      res.status(400).json({ error: '등록된 관리자 계정이 없습니다.' });
      return;
    }
    const currentHash = hashPassword(currentPassword, store.adminCredential.salt);
    if (!timingSafeTextEqual(currentHash, store.adminCredential.passwordHash)) {
      res.status(401).json({ error: '현재 비밀번호가 올바르지 않습니다.' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: '새 비밀번호는 6자 이상으로 입력해 주세요.' });
      return;
    }
    const targetEmail =
      newEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail) ? newEmail : store.adminCredential.email;

    const salt = crypto.randomBytes(16).toString('hex');
    store.adminCredential = {
      email: targetEmail,
      passwordHash: hashPassword(newPassword, salt),
      salt,
      claimedAt: new Date().toISOString(),
    };
    writeStore(store);

    const { token, expiresAt } = signSessionToken(targetEmail);
    res.json({ token, email: targetEmail, expiresAt });
  });

  // Authenticated full site update
  app.put('/api/site', requireAdmin, (req, res) => {
    const store = readStore();
    const incoming = req.body as Partial<SiteData>;

    const nextData: SiteData = {
      ...store.siteData,
      siteInfo: {
        ...store.siteData.siteInfo,
        ...(incoming.siteInfo || {}),
        centerName: sanitizeText(incoming.siteInfo?.centerName, 80, store.siteData.siteInfo.centerName),
        tagline: sanitizeText(incoming.siteInfo?.tagline, 160, store.siteData.siteInfo.tagline),
        representative: sanitizeText(incoming.siteInfo?.representative, 60, store.siteData.siteInfo.representative),
        phone: sanitizeText(incoming.siteInfo?.phone, 40, store.siteData.siteInfo.phone),
        address: sanitizeText(incoming.siteInfo?.address, 200, store.siteData.siteInfo.address),
        operatingHours: sanitizeText(incoming.siteInfo?.operatingHours, 160, store.siteData.siteInfo.operatingHours),
        certificationText: sanitizeText(incoming.siteInfo?.certificationText, 120, store.siteData.siteInfo.certificationText),
        footerNotice: sanitizeText(incoming.siteInfo?.footerNotice, 300, store.siteData.siteInfo.footerNotice),
      },
      theme: {
        ...store.siteData.theme,
        ...(incoming.theme || {}),
      },
      hero: {
        ...store.siteData.hero,
        ...(incoming.hero || {}),
        heroImageUrl: sanitizeSafeUrl(
          incoming.hero?.heroImageUrl,
          store.siteData.hero.heroImageUrl
        ),
      },
      about: {
        ...store.siteData.about,
        ...(incoming.about || {}),
      },
      services: Array.isArray(incoming.services)
        ? incoming.services.map((s, idx) => ({
            id: sanitizeText(s.id, 60, `svc-${idx + 1}`),
            number: sanitizeText(s.number, 10, `0${idx + 1}`),
            title: sanitizeText(s.title, 80),
            subtitle: sanitizeText(s.subtitle, 160),
            description: sanitizeText(s.description, 1500),
            highlights: Array.isArray(s.highlights) ? s.highlights.map((h) => sanitizeText(h, 200)).filter(Boolean) : [],
            imageUrl: sanitizeSafeUrl(s.imageUrl, DEFAULT_SITE_DATA.services[0].imageUrl),
            badgeText: sanitizeText(s.badgeText, 100),
          }))
        : store.siteData.services,
      programs: Array.isArray(incoming.programs) ? incoming.programs : store.siteData.programs,
      equipments: Array.isArray(incoming.equipments) ? incoming.equipments : store.siteData.equipments,
      posts: Array.isArray(incoming.posts)
        ? incoming.posts.map((p) => ({
            ...p,
            imageUrl: sanitizeSafeUrl(p.imageUrl, DEFAULT_SITE_DATA.hero.heroImageUrl),
          }))
        : store.siteData.posts,
      seo: {
        ...store.siteData.seo,
        ...(incoming.seo || {}),
        ogImage: sanitizeSafeUrl(incoming.seo?.ogImage, store.siteData.seo.ogImage),
        canonicalUrl: sanitizeSafeUrl(incoming.seo?.canonicalUrl, ''),
      },
      social: {
        ...store.siteData.social,
        ...(incoming.social || {}),
        kakaoChannelUrl: sanitizeSafeUrl(incoming.social?.kakaoChannelUrl, ''),
        naverBlogUrl: sanitizeSafeUrl(incoming.social?.naverBlogUrl, ''),
        instagramUrl: sanitizeSafeUrl(incoming.social?.instagramUrl, ''),
        youtubeUrl: sanitizeSafeUrl(incoming.social?.youtubeUrl, ''),
        mapShareUrl: sanitizeSafeUrl(incoming.social?.mapShareUrl, ''),
      },
      visibility: {
        ...store.siteData.visibility,
        ...(incoming.visibility || {}),
      },
      updatedAt: new Date().toISOString(),
    };

    store.siteData = nextData;
    writeStore(store);
    res.json(store.siteData);
  });

  // Reset site data to defaults
  app.post('/api/site/reset', requireAdmin, (_req, res) => {
    const store = readStore();
    store.siteData = structuredClone(DEFAULT_SITE_DATA);
    store.siteData.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json(store.siteData);
  });

  // Posts CRUD
  app.post('/api/posts', requireAdmin, (req, res) => {
    const store = readStore();
    const title = sanitizeText(req.body?.title, 180);
    if (!title) {
      res.status(400).json({ error: '게시글 제목을 입력해 주세요.' });
      return;
    }
    const post: PostItem = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category: req.body?.category || '공지사항',
      summary: sanitizeText(req.body?.summary, 400),
      content: sanitizeText(req.body?.content, 10000),
      imageUrl: sanitizeSafeUrl(req.body?.imageUrl, DEFAULT_SITE_DATA.hero.heroImageUrl),
      author: sanitizeText(req.body?.author, 60, store.siteData.siteInfo.representative + ' 대표'),
      publishedAt: sanitizeText(req.body?.publishedAt, 20, new Date().toISOString().slice(0, 10)),
      featured: Boolean(req.body?.featured),
      status: req.body?.status === 'draft' ? 'draft' : 'published',
    };
    store.siteData.posts = [post, ...store.siteData.posts];
    store.siteData.updatedAt = new Date().toISOString();
    writeStore(store);
    res.status(201).json(post);
  });

  app.put('/api/posts/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const idx = store.siteData.posts.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
      return;
    }
    const existing = store.siteData.posts[idx];
    const updated: PostItem = {
      ...existing,
      title: sanitizeText(req.body?.title, 180, existing.title),
      category: req.body?.category || existing.category,
      summary: sanitizeText(req.body?.summary, 400, existing.summary),
      content: sanitizeText(req.body?.content, 10000, existing.content),
      imageUrl: sanitizeSafeUrl(req.body?.imageUrl, existing.imageUrl),
      author: sanitizeText(req.body?.author, 60, existing.author),
      publishedAt: sanitizeText(req.body?.publishedAt, 20, existing.publishedAt),
      featured: typeof req.body?.featured === 'boolean' ? req.body.featured : existing.featured,
      status: req.body?.status === 'draft' ? 'draft' : 'published',
    };
    store.siteData.posts[idx] = updated;
    store.siteData.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json(updated);
  });

  app.delete('/api/posts/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const before = store.siteData.posts.length;
    store.siteData.posts = store.siteData.posts.filter((p) => p.id !== req.params.id);
    if (store.siteData.posts.length === before) {
      res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
      return;
    }
    store.siteData.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json({ ok: true });
  });

  // Safe image upload (base64 data URL -> confined file in data/uploads/)
  app.post('/api/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'PNG, JPG, WEBP 형식의 이미지 파일만 업로드할 수 있습니다.' });
      return;
    }
    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength > 3 * 1024 * 1024) {
      res.status(400).json({ error: '이미지 용량은 3MB 이하로 업로드해 주세요.' });
      return;
    }
    const safeFilename = `img-${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: '잘못된 파일 경로입니다.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${safeFilename}` });
  });

  // Public consultation submission
  app.post('/api/inquiries', (req, res) => {
    const name = sanitizeText(req.body?.name, 60);
    const phone = sanitizeText(req.body?.phone, 40);
    const serviceType = req.body?.serviceType;
    const message = sanitizeText(req.body?.message, 1500);

    if (!name || !phone || !/^[0-9+\-\s()]{7,25}$/.test(phone)) {
      res.status(400).json({ error: '성함과 올바른 연락처를 입력해 주세요.' });
      return;
    }
    const validTypes = ['주야간보호센터', '노인공동생활가정', '복지용구', '장기요양등급 상담'];
    const inquiry: InquiryItem = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      name,
      phone,
      serviceType: validTypes.includes(serviceType) ? serviceType : '주야간보호센터',
      message: message || '상담 요청드립니다.',
      createdAt: new Date().toISOString(),
      status: '대기중',
      adminNote: '',
    };
    const store = readStore();
    store.inquiries = [inquiry, ...store.inquiries];
    writeStore(store);
    res.status(201).json({ ok: true, id: inquiry.id });
  });

  // Admin inquiries management
  app.get('/api/inquiries', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json(store.inquiries);
  });

  app.patch('/api/inquiries/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const idx = store.inquiries.findIndex((item) => item.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: '문의 내역을 찾을 수 없습니다.' });
      return;
    }
    const existing = store.inquiries[idx];
    store.inquiries[idx] = {
      ...existing,
      status: req.body?.status === '상담완료' ? '상담완료' : '대기중',
      adminNote:
        typeof req.body?.adminNote === 'string'
          ? sanitizeText(req.body.adminNote, 500)
          : existing.adminNote,
    };
    writeStore(store);
    res.json(store.inquiries[idx]);
  });

  app.delete('/api/inquiries/:id', requireAdmin, (req, res) => {
    const store = readStore();
    store.inquiries = store.inquiries.filter((item) => item.id !== req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`JH 건강한 복지센터 서버가 포트 ${port}에서 실행 중입니다.`);
  });
}

startServer();
