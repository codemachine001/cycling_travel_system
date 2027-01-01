import { z } from "zod";

export const DifficultyZ = z.enum(["easy", "moderate", "hard", "expert"]);
export type Difficulty = z.infer<typeof DifficultyZ>;

export const LocalizedStringZ = z.object({
  zh: z.string().min(1),
  en: z.string().min(1),
});
export type LocalizedString = z.infer<typeof LocalizedStringZ>;

export const RoadClassZ = z.enum([
  "bike_lane",
  "shared_road_ok",
  "discouraged_or_forbidden",
]);
export type RoadClass = z.infer<typeof RoadClassZ>;

export const PoiKindZ = z.enum([
  "food",
  "sight",
  "support_cafe",
  "support_mall",
  "support_repair",
  "support_pump",
  "metro",
  "border",
  "retreat",
  "rescue",
]);
export type PoiKind = z.infer<typeof PoiKindZ>;

export const MapProviderZ = z.enum(["gaode", "tianditu", "google", "osm"]);
export type MapProvider = z.infer<typeof MapProviderZ>;

export const MAP_PROVIDER_BY_REGION = {
  mainland: ["gaode", "tianditu"] as const,
  hongKong: ["google", "osm"] as const,
  taiwan: ["google"] as const,
  japan: ["google"] as const,
} as const;

export const RouteStatusZ = z.enum(["draft", "published"]);
export type RouteStatus = z.infer<typeof RouteStatusZ>;

export const SlugZ = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const WaypointKindZ = z.enum(["start", "end", "via", "poi_link"]);

export const WaypointZ = z.object({
  seq: z.number().int().nonnegative(),
  name: LocalizedStringZ,
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  kind: WaypointKindZ.default("via"),
  elevationM: z.number().optional(),
});
export type Waypoint = z.infer<typeof WaypointZ>;

/** v1: LineString only — seed merges multi-segment GPX into one LineString. [lng, lat] WGS-84. */
export const TrackGeojsonZ = z.object({
  type: z.literal("LineString"),
  coordinates: z
    .array(z.tuple([z.number(), z.number()]))
    .min(2),
});
export type TrackGeojson = z.infer<typeof TrackGeojsonZ>;

export const ElevationZ = z.object({
  gainM: z.number(),
  lossM: z.number(),
  minM: z.number().optional(),
  maxM: z.number().optional(),
});
export type Elevation = z.infer<typeof ElevationZ>;

export const PoiZ = z.object({
  name: LocalizedStringZ,
  kind: PoiKindZ,
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  notes: z.string().optional(),
  score: z.number().min(0).max(5).optional(),
  scoreSource: z.string().optional(),
  scoreDate: z.string().optional(),
  avgYuan: z.number().nonnegative().optional(),
});
export type Poi = z.infer<typeof PoiZ>;

export const RegionZ = z.object({
  slug: SlugZ,
  name: LocalizedStringZ,
  countryCode: z.string().length(2),
  defaultMapProvider: MapProviderZ,
  isPublished: z.boolean(),
});
export type Region = z.infer<typeof RegionZ>;

export const CityZ = z.object({
  slug: SlugZ,
  regionSlug: SlugZ,
  name: LocalizedStringZ,
  centerLat: z.number().min(-90).max(90).optional(),
  centerLng: z.number().min(-180).max(180).optional(),
  isPublished: z.boolean(),
});
export type City = z.infer<typeof CityZ>;

export const RouteContentZ = z.object({
  slug: SlugZ,
  title: LocalizedStringZ,
  regionSlug: SlugZ,
  citySlug: SlugZ,
  distanceKm: z.number().positive(),
  difficulty: DifficultyZ,
  summary: LocalizedStringZ,
  elevation: ElevationZ.optional(),
  trackGeojson: TrackGeojsonZ,
  waypoints: z.array(WaypointZ).min(2),
  pois: z.array(PoiZ).optional(),
  status: RouteStatusZ.default("draft"),
  bounds: z
    .tuple([
      z.tuple([z.number(), z.number()]),
      z.tuple([z.number(), z.number()]),
    ])
    .optional(),
});
export type RouteContent = z.infer<typeof RouteContentZ>;
