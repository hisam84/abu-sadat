import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkRateLimit,
  clearAttempts,
  getSessionSecret,
  loadConfiguredUsers,
  recordFailedAttempt,
  revokeSessionToken,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './auth.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const COOKIE_NAME = 'photocard_session';
const SESSION_SHORT_SEC = 12 * 60 * 60; // 12 hours
const SESSION_REMEMBER_SEC = 7 * 24 * 60 * 60; // 7 days
const DUMMY_HASH =
  'scrypt$00112233445566778899aabbccddeeff$00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'", 'data:', 'blob:'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'self'"],
        formAction: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

function getClientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function getCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(typeof maxAgeMs === 'number' ? { maxAge: maxAgeMs } : {}),
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const secret = getSessionSecret();
  if (!secret) {
    return res.status(401).json({ authenticated: false });
  }
  const token = req.cookies?.[COOKIE_NAME];
  const user = verifySessionToken(token, secret);
  if (!user) {
    return res.status(401).json({ authenticated: false });
  }
  return res.json({ authenticated: true, user });
});

app.post('/api/auth/login', (req, res) => {
  const secret = getSessionSecret();
  const users = loadConfiguredUsers();

  if (!secret || users.length === 0) {
    return res.status(503).json({
      error: 'Authentication is not configured on the server. Set SESSION_SECRET and ADMIN_PASSWORD_HASH.',
    });
  }

  const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const rememberMe = Boolean(req.body?.rememberMe);

  if (!rawUsername || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const clientIp = getClientIp(req);
  const rateCheck = checkRateLimit(clientIp, rawUsername);
  if (!rateCheck.allowed) {
    res.set('Retry-After', String(rateCheck.retryAfterSeconds));
    return res.status(429).json({
      error: 'Too many failed login attempts. Please wait before trying again.',
      retryAfterSeconds: rateCheck.retryAfterSeconds,
    });
  }

  const normalized = rawUsername.toLowerCase();
  const matchedUser = users.find((u) => u.username === normalized);
  const passwordOk = verifyPassword(password, matchedUser ? matchedUser.passwordHash : DUMMY_HASH);

  if (!matchedUser || !passwordOk) {
    const failState = recordFailedAttempt(clientIp, rawUsername);
    if (failState.locked) {
      res.set('Retry-After', String(failState.retryAfterSeconds));
      return res.status(429).json({
        error: 'Too many failed login attempts. Account temporarily locked.',
        retryAfterSeconds: failState.retryAfterSeconds,
      });
    }
    return res.status(401).json({
      error: 'Invalid username or password.',
      remainingAttempts: failState.remainingAttempts,
    });
  }

  clearAttempts(clientIp, rawUsername);

  const ttlSeconds = rememberMe ? SESSION_REMEMBER_SEC : SESSION_SHORT_SEC;
  const token = signSessionToken({ username: matchedUser.displayName, role: matchedUser.role }, secret, ttlSeconds);

  res.cookie(COOKIE_NAME, token, getCookieOptions(ttlSeconds * 1000));
  return res.json({
    authenticated: true,
    user: { username: matchedUser.displayName, role: matchedUser.role },
  });
});

app.post('/api/auth/logout', (req, res) => {
  const secret = getSessionSecret();
  if (secret) {
    revokeSessionToken(req.cookies?.[COOKIE_NAME], secret);
  }
  res.clearCookie(COOKIE_NAME, getCookieOptions());
  res.json({ ok: true });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir, { index: false, redirect: false }));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

export default app;

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun && !process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3001;
  app.listen(port, () => {
    console.log(`[server] Photocard Studio auth server listening on port ${port}`);
  });
}
