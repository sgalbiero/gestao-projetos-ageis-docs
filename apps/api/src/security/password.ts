import { argon2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(argon2);
const MEMORY_KIB = 65_536;
const PASSES = 3;
const PARALLELISM = 4;
const TAG_LENGTH = 32;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await derive('argon2id', {
    message: Buffer.from(password, 'utf8'),
    nonce: salt,
    parallelism: PARALLELISM,
    tagLength: TAG_LENGTH,
    memory: MEMORY_KIB,
    passes: PASSES,
  });

  return `argon2id$v=19$m=${String(MEMORY_KIB)},t=${String(PASSES)},p=${String(PARALLELISM)}$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const parts = encoded.split('$');
  if (parts.length !== 5 || parts[0] !== 'argon2id' || parts[1] !== 'v=19') return false;
  const parameterText = parts[2];
  const saltText = parts[3];
  const hashText = parts[4];
  if (!parameterText || !saltText || !hashText) return false;
  const parameterMatch = /^m=(\d+),t=(\d+),p=(\d+)$/.exec(parameterText);
  if (!parameterMatch) return false;
  const memory = Number(parameterMatch[1]);
  const passes = Number(parameterMatch[2]);
  const parallelism = Number(parameterMatch[3]);
  if (memory !== MEMORY_KIB || passes !== PASSES || parallelism !== PARALLELISM) {
    return false;
  }

  try {
    const salt = Buffer.from(saltText, 'base64url');
    const expected = Buffer.from(hashText, 'base64url');
    if (salt.length !== 16 || expected.length !== TAG_LENGTH) return false;
    const actual = await derive('argon2id', {
      message: Buffer.from(password, 'utf8'),
      nonce: salt,
      parallelism: PARALLELISM,
      tagLength: TAG_LENGTH,
      memory: MEMORY_KIB,
      passes: PASSES,
    });
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
