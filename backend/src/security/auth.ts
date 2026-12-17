import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { HttpError } from '../shared/http-error';

export interface Identity {
  userId: number;
  username: string;
}

declare global {
  namespace Express {
    interface Request {
      identity?: Identity;
    }
  }
}

export interface TokenPayload {
  sub: string;
  userId: number;
  username: string;
  /** Opaque fingerprint of the stored password hash so changing passwords invalidates old tokens. */
  pwv: string;
  exp: number;
}

export interface AuthAccount {
  passwordHash: string;
  identity: Identity;
}

export type RevocationList = ReturnType<typeof createRevocationList>;

export const SESSION_COOKIE_NAME = 'dbo_session';
export const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const JWT_EXPIRES_IN = '8h';
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_WINDOW = 30;
const SESSION_EXPIRED_MESSAGE = 'Session expired';

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret && secret !== 'change-me-in-production') return secret;
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return 'test-only-jwt-secret-do-not-use-in-prod';
  }
  if (secret === 'change-me-in-production' && process.env.NODE_ENV !== 'production') {
    return secret;
  }
  throw new Error(
    'Missing or insecure JWT_SECRET. Generate one with: ' +
      "node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\"",
  );
}

export function passwordVersion(passwordHash: string): string {
  return createHmac('sha256', getJwtSecret()).update(passwordHash).digest('hex').slice(0, 16);
}

export function issueToken(userId: number, username: string, passwordHash: string): string {
  return jwt.sign(
    { sub: String(userId), userId, username, pwv: passwordVersion(passwordHash) },
    getJwtSecret(),
    { algorithm: 'HS256', expiresIn: JWT_EXPIRES_IN },
  );
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    if (typeof decoded !== 'object' || decoded === null) return null;
    const payload = decoded as Partial<TokenPayload>;
    if (
      typeof payload.userId !== 'number' ||
      typeof payload.username !== 'string' ||
      typeof payload.pwv !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    return payload as TokenPayload;
  } catch {
    return null;
  }
}

export function createRevocationList() {
  const revoked = new Map<string, number>();

  function prune(): void {
    const nowSeconds = Math.floor(Date.now() / 1000);
    for (const [token, exp] of revoked.entries()) {
      if (exp <= nowSeconds) revoked.delete(token);
    }
  }

  return {
    revoke(token: string, exp: number): void {
      prune();
      revoked.set(token, exp);
    },
    isRevoked(token: string): boolean {
      prune();
      return revoked.has(token);
    },
  };
}

export function createRateLimiter(
  windowMs = RATE_WINDOW_MS,
  maxAttempts = MAX_ATTEMPTS_PER_WINDOW,
): RequestHandler {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return (req, _res, next) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    const current = buckets.get(key);

    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    current.count += 1;
    if (current.count > maxAttempts) {
      next(new HttpError(429, 'Too many attempts. Please try again later.'));
      return;
    }

    next();
  };
}

function readCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;
  const parts = header.split(';');
  for (const part of parts) {
    const [rawKey, ...rawValue] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rawValue.join('='));
    }
  }
  return null;
}

export function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  return readCookie(req.headers.cookie, SESSION_COOKIE_NAME);
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DURATION_MS,
    path: '/',
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
}

async function resolveIdentity(
  req: Request,
  loadAccount: (userId: number) => Promise<AuthAccount | null>,
  revocations: RevocationList,
): Promise<Identity | null> {
  const token = extractToken(req);
  if (!token || revocations.isRevoked(token)) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const account = await loadAccount(payload.userId);
  if (!account) return null;

  const expectedVersion = passwordVersion(account.passwordHash);
  const actualBuf = Buffer.from(payload.pwv, 'utf8');
  const expectedBuf = Buffer.from(expectedVersion, 'utf8');
  if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
    return null;
  }

  return account.identity;
}

export function requireAuth(
  loadAccount: (userId: number) => Promise<AuthAccount | null>,
  revocations: RevocationList,
): RequestHandler {
  return (req, _res, next) => {
    resolveIdentity(req, loadAccount, revocations)
      .then((identity) => {
        if (!identity) {
          next(new HttpError(401, SESSION_EXPIRED_MESSAGE));
          return;
        }
        req.identity = identity;
        next();
      })
      .catch(next);
  };
}

export function optionalAuth(
  loadAccount: (userId: number) => Promise<AuthAccount | null>,
  revocations: RevocationList,
): RequestHandler {
  return (req, _res, next) => {
    resolveIdentity(req, loadAccount, revocations)
      .then((identity) => {
        if (identity) req.identity = identity;
        next();
      })
      .catch(next);
  };
}

export function generateGuestToken(): string {
  return randomBytes(24).toString('hex');
}

export function hashGuestToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function verifyGuestToken(token: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashGuestToken(token), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
