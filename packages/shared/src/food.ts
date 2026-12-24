/** Dianping food policy: do not recommend below this score when known. */
export const FOOD_DIANPING_MIN_SCORE = 4.1;

export const FOOD_PRICE_BANDS_YUAN = [80, 100, 150, 200] as const;

/**
 * When a numeric score exists, recommend only if it is >= 4.1.
 * Missing scores are not auto-recommended (show 「未查到」 in UI).
 */
export function isFoodRecommendable(score: number | null | undefined): boolean {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return false;
  }
  return score >= FOOD_DIANPING_MIN_SCORE;
}
