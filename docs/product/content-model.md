# Content model and platform foundations

## Product principle

Map-first user-generated cycling platform. We provide the map, tools, structure, search, safety and community features; routes, food, sights, photos and local knowledge mainly come from users.

## Core content types

### Route
- Title, description, language
- GPX/TCX/FIT file and parsed track
- Start/end area (with optional privacy trimming near home)
- Distance, elevation gain, estimated leisure time, difficulty
- Surface/road type, traffic level, shade, water/toilet/metro retreat points
- Suitable bike type, best season/time, hazards and roadworks
- Photos, tags, author, created/updated time
- Visibility: public, unlisted, private
- Source: manual upload, Strava export, Garmin export, in-app planning
- Stats: views, saves, downloads/exports, completions, ratings

### Place / POI
- Type: food, sight/check-in, cafe, convenience store, bike shop/repair, water, toilet, metro retreat, rest area, danger point
- Name, photos, location, opening hours, price level
- Distance from route and detour time
- User rating, worth-visiting score, recommended dishes/photo spots
- External reference scores where legally available, clearly labelled by source and date (for example Dianping)
- Bike parking, water refill, toilet, charging, group-friendly notes

### Post / update
- Route condition update, closure, hazard, event ride, meetup
- Photos/video, location, expiry time for temporary hazards
- Comments, likes, reports and moderation state

### User
- Display name, avatar, home area (optional), bike type, languages
- Social login: Google, Apple, Facebook, WeChat where feasible; email fallback
- Reputation: routes shared, helpful ratings, rescue helper history
- Privacy controls for location, routes and rescue visibility

### Rescue request
- One-tap help request with category: puncture, mechanical, crash/injury, lost, battery, other
- Precise location shared only after explicit user action, for a limited time
- Message, photo, phone/contact preference, bike description
- Nearby opted-in cyclists receive notification; responders can accept and navigate
- Status: open, helper coming, resolved, cancelled, expired
- Safety: emergency disclaimer, call emergency services for serious injury; anti-abuse, rate limits, report/block, location auto-expire

## Map-first experience

- Home screen is a map, not a feed.
- Search by place, route, food, sight, toilet, repair, metro, rescue.
- Filters: distance from current location/route, rating, open now, bike parking, water, toilet, worth-visiting score.
- Route and POI cards open from map pins; big buttons for riding use.
- Offline/cache consideration for cross-border riding and weak signal.

## Multiple languages

- Reserve i18n from day one: Traditional Chinese, Simplified Chinese, English first.
- UI strings separated from code; user content keeps original language with optional translation later.
- Place names may have zh-Hant, zh-Hans and English variants.
- Date, distance, currency and map provider behaviour localised.

## Social signup and accounts

- Social login plus email fallback.
- Account linking for Strava/Garmin import where APIs and permissions allow; file upload always available as fallback.
- Consent screens for public sharing, location use, rescue notifications and data use.
- Moderation: report, hide, ban, spam control, photo/content review workflow.

## Long-term data use

With user consent and anonymisation where appropriate, accumulated data can support:
- Popular leisure routes and seasonal recommendations
- Food/sight quality ranking from real cyclist visits
- Hazard, closure and road-condition alerts
- Rescue coverage and response-time improvement
- Better route planning by surface, traffic, shade, toilets, water and metro retreats
- Community events, group rides and local business partnerships
- Aggregate insights for cycling infrastructure advocacy

Data must not be sold as identifiable personal data. Public stats should be aggregated/anonymised, location history minimised, and users able to export/delete their content.
