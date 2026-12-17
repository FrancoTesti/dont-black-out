import { describe, expect, it } from 'vitest';
import {
  createRateLimiter,
  createRevocationList,
  generateGuestToken,
  hashGuestToken,
  issueToken,
  passwordVersion,
  verifyGuestToken,
  verifyToken,
} from '../security/auth';
import { hashPassword, isPasswordHash, verifyPassword } from '../security/password';

describe('password hashing', () => {
  it('hashes with scrypt format and verifies correctly', async () => {
    const hash = await hashPassword('super-secret-123');
    expect(isPasswordHash(hash)).toBe(true);
    expect(await verifyPassword('super-secret-123', hash)).toBe(true);
    expect(await verifyPassword('wrong-password', hash)).toBe(false);
    expect(await verifyPassword('super-secret-123', 'not-a-hash')).toBe(false);
  });

  it('produces unique salts for identical passwords', async () => {
    const a = await hashPassword('same-password');
    const b = await hashPassword('same-password');
    expect(a).not.toBe(b);
  });
});

describe('JWT and security helpers', () => {
  it('issues and verifies HS256 token with password version fingerprint', async () => {
    const hash = await hashPassword('password-123');
    const token = issueToken(42, 'franco', hash);
    const payload = verifyToken(token);

    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe(42);
    expect(payload?.username).toBe('franco');
    expect(payload?.pwv).toBe(passwordVersion(hash));
    expect(verifyToken(`${token}tampered`)).toBeNull();
  });

  it('revokes tokens until expiration', async () => {
    const list = createRevocationList();
    const futureExp = Math.floor(Date.now() / 1000) + 600;
    const pastExp = Math.floor(Date.now() / 1000) - 10;

    list.revoke('tok-1', futureExp);
    list.revoke('tok-expired', pastExp);

    expect(list.isRevoked('tok-1')).toBe(true);
    expect(list.isRevoked('tok-expired')).toBe(false);
    expect(list.isRevoked('tok-unknown')).toBe(false);
  });

  it('blocks requests exceeding the rate limit window', () => {
    const limiter = createRateLimiter(60_000, 2);
    const req = { ip: '127.0.0.1' } as never;
    const res = {} as never;
    const errors: unknown[] = [];

    limiter(req, res, (err?: unknown) => errors.push(err));
    limiter(req, res, (err?: unknown) => errors.push(err));
    limiter(req, res, (err?: unknown) => errors.push(err));

    expect(errors[0]).toBeUndefined();
    expect(errors[1]).toBeUndefined();
    expect(errors[2]).toBeInstanceOf(Error);
  });

  it('generates, hashes and verifies guest tokens', () => {
    const token = generateGuestToken();
    const hash = hashGuestToken(token);
    expect(verifyGuestToken(token, hash)).toBe(true);
    expect(verifyGuestToken('other-token', hash)).toBe(false);
  });
});
