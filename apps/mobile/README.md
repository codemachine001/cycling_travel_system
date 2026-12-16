# apps/mobile — reserved (Apple + Android)

**Status:** placeholder for Phase 2+.

## Plan

- Prefer **Expo (React Native)** so iOS and Android share one codebase.
- Consume the same `apps/api` REST JSON API and `@cts/shared` types.
- Auth: Bearer access tokens (mobile-friendly); do not depend on web-only cookies for the access token.

## Do not

- Scaffold Expo/RN here in Phase 1 unless Owner explicitly asks.
- Put website-only code in this folder.

## When starting mobile

1. `npx create-expo-app@latest .` inside this folder (or Owner-approved alternative).
2. Wire `NEXT_PUBLIC_API_BASE_URL` equivalent → API base URL.
3. Reuse map provider matrix from `docs/product/wan-content-requirements.md`.
