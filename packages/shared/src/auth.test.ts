import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AuthProviderZ,
  SocialProviderZ,
  isMetaFamilyProvider,
} from "./auth.js";

describe("SSO providers", () => {
  it("accepts Google and the Meta family", () => {
    for (const p of ["google", "facebook", "instagram", "meta"] as const) {
      assert.equal(SocialProviderZ.parse(p), p);
    }
    assert.equal(AuthProviderZ.parse("email"), "email");
  });

  it("rejects providers that are out of v1 SSO", () => {
    assert.equal(SocialProviderZ.safeParse("wechat").success, false);
    assert.equal(SocialProviderZ.safeParse("apple").success, false);
  });

  it("groups Facebook, Instagram, and Meta on one Meta app", () => {
    assert.equal(isMetaFamilyProvider("facebook"), true);
    assert.equal(isMetaFamilyProvider("instagram"), true);
    assert.equal(isMetaFamilyProvider("meta"), true);
    assert.equal(isMetaFamilyProvider("google"), false);
    assert.equal(isMetaFamilyProvider("email"), false);
  });
});
