import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const KEY_LENGTH = 32;
const HASH_PATTERN = /^s\$[a-f0-9]{32}\$[a-f0-9]{64}$/;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const key = (await derive(password, salt, KEY_LENGTH)) as Buffer;
  return `s$${salt}$${key.toString('hex')}`;
}

export function isPasswordHash(value: string): boolean {
  return HASH_PATTERN.test(value);
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  if (!isPasswordHash(encoded)) return false;
  const [, salt, hash] = encoded.split('$');
  const actual = (await derive(password, salt, KEY_LENGTH)) as Buffer;
  return timingSafeEqual(actual, Buffer.from(hash, 'hex'));
}
