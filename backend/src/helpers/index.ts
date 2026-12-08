import crypto from 'crypto';
import bcrypt from 'bcrypt';

const BCRYPT_ROUNDS = 12;

// Part of the old HMAC password scheme. Required to check those hashes
// once, so a successful login can replace them with bcrypt.
const LEGACY_PEPPER = 'investly-REST-API';

export const random = () => crypto.randomBytes(32).toString('base64url');

export const hashPassword = (password: string) => bcrypt.hash(password, BCRYPT_ROUNDS);

export const verifyPassword = (password: string, passwordHash: string) =>
  bcrypt.compare(password, passwordHash);

export const verifyLegacyPassword = (salt: string, password: string, storedHash: string) => {
  const candidate = crypto
    .createHmac('sha256', [salt, password].join('/'))
    .update(LEGACY_PEPPER)
    .digest('hex');

  const candidateBuffer = Buffer.from(candidate);
  const storedBuffer = Buffer.from(storedHash);

  if (candidateBuffer.length !== storedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(candidateBuffer, storedBuffer);
};
