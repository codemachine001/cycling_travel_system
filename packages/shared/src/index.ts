/** Shared contracts — expand with Zod + WGS84↔GCJ-02 in PR-002 */

export type LocalizedString = {
  zh: string;
  en: string;
};

export type Difficulty = "easy" | "moderate" | "hard" | "expert";

/** Road classification (Wan requirement #8) */
export type RoadClass =
  | "bike_lane"
  | "shared_road_ok"
  | "discouraged_or_forbidden";

/** POI kinds for map-first layers (Wan #1, #9–11) */
export type PoiKind =
  | "food"
  | "sight"
  | "support_cafe"
  | "support_mall"
  | "support_repair"
  | "support_pump"
  | "metro"
  | "border"
  | "retreat"
  | "rescue";

export const MAP_PROVIDER_BY_REGION = {
  mainland: ["gaode", "tianditu"] as const,
  hongKong: ["google", "osm"] as const,
  taiwan: ["google"] as const,
  japan: ["google"] as const,
} as const;

/** Dianping food policy: do not recommend below this score when known */
export const FOOD_DIANPING_MIN_SCORE = 4.1;
