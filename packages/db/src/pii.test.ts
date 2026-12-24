import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  decryptUtf8,
  encryptUtf8,
  hashEmail,
  loadPiiKeys,
  normalizeEmail,
} from "./pii.js";

const KEY = Buffer.from("0".repeat(64), "hex");
const PEPPER = Buffer.from("1".repeat(64), "hex");

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    assert.equal(normalizeEmail("  Foo.Bar@Example.COM "), "foo.bar@example.com");
  });
});

describe("AES-256-CBC", () => {
  it("round-trips UTF-8 including CJK display names", () => {
    const plain = "騎友阿明";
    const enc = encryptUtf8(plain, KEY);
    assert.equal(enc.iv.length, 16);
    assert.ok(enc.ciphertext.length > 0);
    assert.notEqual(enc.ciphertext.toString("utf8"), plain);
    assert.equal(decryptUtf8(enc, KEY), plain);
  });

  it("uses a unique IV each call", () => {
    const a = encryptUtf8("a@b.co", KEY);
    const b = encryptUtf8("a@b.co", KEY);
    assert.notEqual(a.iv.toString("hex"), b.iv.toString("hex"));
    assert.notEqual(a.ciphertext.toString("hex"), b.ciphertext.toString("hex"));
  });
});

describe("hashEmail", () => {
  it("is stable for the same normalized email", () => {
    const h1 = hashEmail("Wan@Example.com", PEPPER);
    const h2 = hashEmail("  wan@example.com  ", PEPPER);
    assert.equal(h1, h2);
    assert.match(h1, /^[0-9a-f]{64}$/);
  });

  it("differs for different emails", () => {
    assert.notEqual(hashEmail("a@b.co", PEPPER), hashEmail("c@d.co", PEPPER));
  });
});

describe("loadPiiKeys", () => {
  it("accepts 64-hex keys", () => {
    const keys = loadPiiKeys({
      PII_ENCRYPTION_KEY: "ab".repeat(32),
      EMAIL_HASH_PEPPER: "cd".repeat(32),
    });
    assert.equal(keys.encryptionKey.length, 32);
    assert.equal(keys.emailHashPepper.length, 32);
  });

  it("rejects missing or short keys", () => {
    assert.throws(() => loadPiiKeys({}));
    assert.throws(() =>
      loadPiiKeys({
        PII_ENCRYPTION_KEY: "too-short",
        EMAIL_HASH_PEPPER: "cd".repeat(32),
      }),
    );
  });
});
