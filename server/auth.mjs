import crypto from 'node:crypto';

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
const KEY_LEN = 64;

export const MAX_FAILED_ATTEMPTS = 5;
export const WINDOW_MS = 15 * 60 * 1000;
export const LOCKOUT_MS = 15 * 60 * 1000;
const IP_GLOBAL_MAX_ATTEMPTS = 20;

const attemptStore = new Map();
const revokedTokens = new Map();
let cachedDevUser = null;

export function hashPassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, KEY_LEN, SCRYPT_PARAMS);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string') {
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) {
    return false;
  }
  try {
    const expected = Buffer.from(hashHex, 'hex');
    const derived = crypto.scryptSync(password, salt, expected.length, SCRYPT_PARAMS);
    if (derived.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function signSessionToken(user, secret, ttlSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    jti: crypto.randomBytes(12).toString('hex'),
    u: user.username,
    r: user.role || 'admin',
    iat: now,
    exp: now + ttlSeconds,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encodedPayload).digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function pruneRevokedTokens(nowSec) {
  if (revokedTokens.size === 0) return;
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= nowSec) {
      revokedTokens.delete(jti);
    }
  }
}

export function verifySessionToken(token, secret) {
  if (typeof token !== 'string' || typeof secret !== 'string' || !secret) {
    return null;
  }
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) {
    return null;
  }
  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig) {
    return null;
  }
  try {
    const expectedSig = crypto.createHmac('sha256', secret).update(encodedPayload).digest();
    const providedBuf = Buffer.from(providedSig, 'base64url');
    if (expectedSig.length !== providedBuf.length || !crypto.timingSafeEqual(expectedSig, providedBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload.u !== 'string' || typeof payload.exp !== 'number' || payload.exp <= now) {
      return null;
    }
    pruneRevokedTokens(now);
    if (typeof payload.jti === 'string' && revokedTokens.has(payload.jti)) {
      return null;
    }
    return { username: payload.u, role: typeof payload.r === 'string' ? payload.r : 'admin' };
  } catch {
    return null;
  }
}

export function revokeSessionToken(token, secret) {
  if (typeof token !== 'string' || typeof secret !== 'string' || !secret) {
    return;
  }
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return;
  try {
    const encodedPayload = token.slice(0, dotIdx);
    const providedSig = token.slice(dotIdx + 1);
    const expectedSig = crypto.createHmac('sha256', secret).update(encodedPayload).digest();
    const providedBuf = Buffer.from(providedSig, 'base64url');
    if (expectedSig.length !== providedBuf.length || !crypto.timingSafeEqual(expectedSig, providedBuf)) {
      return;
    }
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (payload && typeof payload.jti === 'string' && typeof payload.exp === 'number' && payload.exp > now) {
      pruneRevokedTokens(now);
      if (revokedTokens.size > 10000) {
        revokedTokens.clear();
      }
      revokedTokens.set(payload.jti, payload.exp);
    }
  } catch {
    // Ignore malformed token on logout
  }
}

export function getSessionSecret() {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production' || process.env.RENDER || process.env.VERCEL) {
    return null;
  }
  return 'dev-only-photocard-session-secret-change-in-prod';
}

export function loadConfiguredUsers() {
  const users = [];

  if (process.env.AUTH_USERS) {
    try {
      const parsed = JSON.parse(process.env.AUTH_USERS);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item.username === 'string' && typeof item.passwordHash === 'string') {
            users.push({
              username: item.username.trim().toLowerCase(),
              displayName: item.username.trim(),
              passwordHash: item.passwordHash.trim(),
              role: typeof item.role === 'string' ? item.role : 'admin',
            });
          }
        }
      }
    } catch (err) {
      console.error('[auth] Failed to parse AUTH_USERS JSON:', err.message);
    }
  }

  const adminUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  const adminHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (adminHash) {
    const normalized = adminUser.toLowerCase();
    if (!users.some((u) => u.username === normalized)) {
      users.push({
        username: normalized,
        displayName: adminUser,
        passwordHash: adminHash,
        role: 'admin',
      });
    }
  }

  if (users.length === 0 && process.env.NODE_ENV !== 'production' && !process.env.RENDER && !process.env.VERCEL) {
    if (!cachedDevUser) {
      const generatedPass = crypto.randomBytes(9).toString('base64url');
      cachedDevUser = {
        username: 'admin',
        displayName: 'admin',
        passwordHash: hashPassword(generatedPass),
        role: 'admin',
      };
      console.warn(
        `[auth] No ADMIN_PASSWORD_HASH or AUTH_USERS set. Generated one-time DEV-ONLY login -> username: admin | password: ${generatedPass}`
      );
    }
    users.push(cachedDevUser);
  }

  return users;
}

function pruneEntry(key, now) {
  const entry = attemptStore.get(key);
  if (!entry) return null;
  if (entry.lockedUntil && entry.lockedUntil <= now) {
    attemptStore.delete(key);
    return null;
  }
  if (!entry.lockedUntil && now - entry.firstAttemptAt > WINDOW_MS) {
    attemptStore.delete(key);
    return null;
  }
  return entry;
}

export function checkRateLimit(ip, username) {
  const now = Date.now();
  const userKey = `u:${ip}::${String(username || '').trim().toLowerCase()}`;
  const ipKey = `ip:${ip}`;

  const ipEntry = pruneEntry(ipKey, now);
  if (ipEntry?.lockedUntil && ipEntry.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((ipEntry.lockedUntil - now) / 1000),
      remainingAttempts: 0,
    };
  }

  const userEntry = pruneEntry(userKey, now);
  if (userEntry?.lockedUntil && userEntry.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((userEntry.lockedUntil - now) / 1000),
      remainingAttempts: 0,
    };
  }

  const count = userEntry ? userEntry.count : 0;
  return {
    allowed: true,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - count),
  };
}

export function recordFailedAttempt(ip, username) {
  const now = Date.now();
  if (attemptStore.size > 5000) {
    attemptStore.clear();
  }

  const userKey = `u:${ip}::${String(username || '').trim().toLowerCase()}`;
  const ipKey = `ip:${ip}`;

  const existingUser = pruneEntry(userKey, now);
  const nextUserCount = (existingUser?.count || 0) + 1;
  const userLockedUntil = nextUserCount >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_MS : 0;
  attemptStore.set(userKey, {
    count: nextUserCount,
    firstAttemptAt: existingUser?.firstAttemptAt || now,
    lockedUntil: userLockedUntil,
  });

  const existingIp = pruneEntry(ipKey, now);
  const nextIpCount = (existingIp?.count || 0) + 1;
  const ipLockedUntil = nextIpCount >= IP_GLOBAL_MAX_ATTEMPTS ? now + LOCKOUT_MS : 0;
  attemptStore.set(ipKey, {
    count: nextIpCount,
    firstAttemptAt: existingIp?.firstAttemptAt || now,
    lockedUntil: ipLockedUntil,
  });

  const lockedUntil = Math.max(userLockedUntil, ipLockedUntil);
  return {
    locked: lockedUntil > now,
    retryAfterSeconds: lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0,
    remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - nextUserCount),
  };
}

export function clearAttempts(ip, username) {
  const userKey = `u:${ip}::${String(username || '').trim().toLowerCase()}`;
  attemptStore.delete(userKey);
}
