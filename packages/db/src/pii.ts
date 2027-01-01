import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

const ALGO = "aes-256-cbc";
const IV_LEN = 16;
const KEY_LEN = 32;

export type EncryptedField = {
  ciphertext: Buffer;
  iv: Buffer;
};

function parseHexKey(name: string, raw: string | undefined): Buffer {
  if (!raw || !/^[0-9a-fA-F]{64}$/.test(raw.trim())) {
    throw new Error(
      `${name} must be 64 hex characters (32 bytes). Generate with: openssl rand -hex 32`,
    );
  }
  return Buffer.from(raw.trim(), "hex");
}

export function loadPiiKeys(env: NodeJS.ProcessEnv = process.env): {
  encryptionKey: Buffer;
  emailHashPepper: Buffer;
} {
  return {
    encryptionKey: parseHexKey("PII_ENCRYPTION_KEY", env["PII_ENCRYPTION_KEY"]),
    emailHashPepper: parseHexKey("EMAIL_HASH_PEPPER", env["EMAIL_HASH_PEPPER"]),
  };
}

/** Trim + lowercase. Use before encrypt and before email_hash. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function encryptUtf8(plaintext: string, key: Buffer): EncryptedField {
  if (key.length !== KEY_LEN) {
    throw new Error("AES-256-CBC key must be 32 bytes");
  }
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv(ALGO, key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  return { ciphertext, iv };
}

export function decryptUtf8(
  field: EncryptedField,
  key: Buffer,
): string {
  if (key.length !== KEY_LEN) {
    throw new Error("AES-256-CBC key must be 32 bytes");
  }
  if (field.iv.length !== IV_LEN) {
    throw new Error("AES-256-CBC IV must be 16 bytes");
  }
  const decipher = createDecipheriv(ALGO, key, field.iv);
  const out = Buffer.concat([
    decipher.update(field.ciphertext),
    decipher.final(),
  ]);
  return out.toString("utf8");
}

/** HMAC-SHA256 hex for support lookup: WHERE email_hash = hashEmail(query). */
export function hashEmail(email: string, pepper: Buffer): string {
  const normalized = normalizeEmail(email);
  return createHmac("sha256", pepper).update(normalized, "utf8").digest("hex");
}
