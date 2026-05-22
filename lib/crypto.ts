import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // Standard for GCM
const AUTH_TAG_LENGTH = 16;

/**
 * Encrypt a plain text string using AES-256-GCM.
 * Returns an object containing the encrypted text, IV, and Auth Tag as hex strings.
 */
export function encryptText(text: string): { encryptedText: string; iv: string; authTag: string } {
  const secretKeyHex = process.env.ENCRYPTION_SECRET_KEY;
  if (!secretKeyHex || secretKeyHex.length !== 64) {
    throw new Error('ENCRYPTION_SECRET_KEY environment variable must be a 64-character hex string (32 bytes).');
  }

  const key = Buffer.from(secretKeyHex, 'hex');
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return {
    encryptedText: encrypted,
    iv: iv.toString('hex'),
    authTag
  };
}

/**
 * Decrypt an AES-256-GCM encrypted string back to UTF-8 text.
 */
export function decryptText(encryptedText: string, ivHex: string, authTagHex: string): string {
  const secretKeyHex = process.env.ENCRYPTION_SECRET_KEY;
  if (!secretKeyHex || secretKeyHex.length !== 64) {
    throw new Error('ENCRYPTION_SECRET_KEY environment variable must be a 64-character hex string (32 bytes).');
  }

  const key = Buffer.from(secretKeyHex, 'hex');
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
