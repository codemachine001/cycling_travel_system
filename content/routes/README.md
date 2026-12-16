# Curated routes (Phase 1 write path)

Each published route needs:

1. `<slug>.md` — metadata, bilingual summary, waypoints table, POIs  
2. Sibling `<slug>.gpx` **or** `<slug>.geojson` — dense track (LineString)

## Folders

- `shenzhen/` — mainland Shenzhen (Gaode map)
- `hong-kong/` — Hong Kong (Google Maps preferred)

## Authoring (Wan + Muse)

See `docs/runbooks/muse-content-workflow.md`.

## Rules

- Store coordinates as **WGS-84** in files; display conversion is app-side.
- Food: do not recommend Dianping &lt; 4.1 when score known (`wan-content-requirements.md`).
- Road class: tag segments / notes as bike_lane / shared_road_ok / discouraged_or_forbidden.
- Reseed **overwrites** DB rows by slug when Owner runs `npm run seed`.
