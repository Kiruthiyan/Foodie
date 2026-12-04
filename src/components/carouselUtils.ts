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
