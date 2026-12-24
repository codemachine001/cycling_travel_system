import { z } from "zod";

/** Social SSO buttons on the site (Owner 2026-12-21). */
export const SocialProviderZ = z.enum([
  "google",
  "facebook",
  "instagram",
  "meta",
]);
export type SocialProvider = z.infer<typeof SocialProviderZ>;

export const AuthProviderZ = z.enum([
  "email",
  "google",
  "facebook",
  "instagram",
  "meta",
]);
export type AuthProvider = z.infer<typeof AuthProviderZ>;

/** Facebook, Instagram, and Meta Account share one Meta developer app. */
export const META_FAMILY_PROVIDERS = [
  "facebook",
  "instagram",
  "meta",
] as const satisfies readonly SocialProvider[];

export function isMetaFamilyProvider(
  provider: AuthProvider,
): provider is (typeof META_FAMILY_PROVIDERS)[number] {
  return (META_FAMILY_PROVIDERS as readonly string[]).includes(provider);
}
