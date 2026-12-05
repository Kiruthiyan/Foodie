import { MealSummary } from '../api/mealDbApi';

export const CAROUSEL_AUTO_ADVANCE_MS = 5000;
export const MAX_FEATURED_RECIPES = 5;
export const MIN_CAROUSEL_ITEMS = 3;

/**
 * Selects up to 5 unique featured recipes from the API list.
 * Returns both featured items and the remaining grid items without duplicates.
 */
export function partitionFeaturedMeals(meals: MealSummary[]): {
  featured: MealSummary[];
  remaining: MealSummary[];
} {
  if (!meals || meals.length === 0) {
    return { featured: [], remaining: [] };
  }

  // Deduplicate by idMeal while preserving order
  const seen = new Set<string>();
  const unique: MealSummary[] = [];
  for (const meal of meals) {
    if (!seen.has(meal.idMeal)) {
      seen.add(meal.idMeal);
      unique.push(meal);
    }
  }

  if (unique.length < MIN_CAROUSEL_ITEMS) {
    return { featured: unique, remaining: [] };
  }

  const featuredCount = Math.min(MAX_FEATURED_RECIPES, unique.length);
  return {
    featured: unique.slice(0, featuredCount),
    remaining: unique.slice(featuredCount),
  };
}

/**
 * Computes the next slide index with continuous wrap-around looping.
 */
export function getNextCarouselIndex(currentIndex: number, totalItems: number): number {
  if (totalItems <= 1) return 0;
  if (currentIndex < 0 || currentIndex >= totalItems - 1) {
    return 0;
  }
  return currentIndex + 1;
}

export interface AutoAdvanceCondition {
  itemCount: number;
  isFocused: boolean;
  isAppActive: boolean;
  isPaused: boolean;
  isInteracting: boolean;
  reduceMotion: boolean;
}

/**
 * Determines whether the carousel auto-advance timer should run.
 */
export function shouldAutoAdvanceCarousel(cond: AutoAdvanceCondition): boolean {
  return (
    cond.itemCount > 1 &&
    cond.isFocused &&
    cond.isAppActive &&
    !cond.isPaused &&
    !cond.isInteracting &&
    !cond.reduceMotion
  );
}

/**
 * Builds the data for a seamless loop: [last, ...items, first].
 * Real item i lives at scroll position i + 1. Single items are not cloned.
 */
export function buildLoopedItems<T>(items: T[]): T[] {
  if (items.length <= 1) return items;
  return [items[items.length - 1], ...items, items[0]];
}

/** Maps a scroll position in looped data back to the real item index. */
export function loopPositionToIndex(position: number, totalItems: number): number {
  if (totalItems <= 1) return 0;
  if (position <= 0) return totalItems - 1;
  if (position >= totalItems + 1) return 0;
  return position - 1;
}

/**
 * When the list rests on a cloned edge slide, returns the real position to jump to
 * (without animation) so looping is invisible. Returns null when no jump is needed.
 */
export function getLoopJumpPosition(position: number, totalItems: number): number | null {
  if (totalItems <= 1) return null;
  if (position <= 0) return totalItems;
  if (position >= totalItems + 1) return 1;
  return null;
}

/**
 * Starts the auto-advance interval and returns its teardown. Used from an effect so every
 * blur, background, pause, drag or unmount (which flip the effect's condition) clears it.
 */
export function startCarouselTimer(
  onTick: () => void,
  intervalMs: number = CAROUSEL_AUTO_ADVANCE_MS
): () => void {
  const timer = setInterval(onTick, intervalMs);
  return () => clearInterval(timer);
}
