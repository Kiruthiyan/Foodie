import {
  CAROUSEL_AUTO_ADVANCE_MS,
  getNextCarouselIndex,
  partitionFeaturedMeals,
  shouldAutoAdvanceCarousel,
  startCarouselTimer,
} from '../src/components/carouselUtils';
import { MealSummary } from '../src/api/mealDbApi';

const makeMeals = (count: number): MealSummary[] =>
  Array.from({ length: count }, (_, idx) => ({
    idMeal: String(52770 + idx),
    strMeal: `Recipe ${idx + 1}`,
    strMealThumb: `https://example.com/${idx + 1}.jpg`,
    strCategory: 'Chicken',
    strArea: 'Japanese',
  }));

describe('Featured Carousel Logic', () => {
  it('partitions 3 to 5 unique featured recipes without duplicating in remaining grid', () => {
    const meals = makeMeals(8);
    const { featured, remaining } = partitionFeaturedMeals(meals);

    expect(featured).toHaveLength(5);
    expect(remaining).toHaveLength(3);

    const featuredIds = new Set(featured.map((m) => m.idMeal));
    expect(remaining.some((m) => featuredIds.has(m.idMeal))).toBe(false);
  });

  it('deduplicates repeated meals before partitioning', () => {
    const meals = [...makeMeals(3), ...makeMeals(2)];
    const { featured, remaining } = partitionFeaturedMeals(meals);

    expect(featured).toHaveLength(3);
    expect(remaining).toHaveLength(0);
  });

  it('advances slides and loops continuously without out-of-bounds indices', () => {
    expect(getNextCarouselIndex(0, 5)).toBe(1);
    expect(getNextCarouselIndex(3, 5)).toBe(4);
    expect(getNextCarouselIndex(4, 5)).toBe(0);
    expect(getNextCarouselIndex(-1, 5)).toBe(0);
    expect(getNextCarouselIndex(0, 1)).toBe(0);
  });

  it('gates auto-advance on pause, user interaction, screen focus, app state, and reduced motion', () => {
    const base = {
      itemCount: 5,
      isFocused: true,
      isAppActive: true,
      isPaused: false,
      isInteracting: false,
      reduceMotion: false,
    };

    expect(shouldAutoAdvanceCarousel(base)).toBe(true);
    expect(shouldAutoAdvanceCarousel({ ...base, isPaused: true })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, isInteracting: true })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, isFocused: false })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, isAppActive: false })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, reduceMotion: true })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, itemCount: 1 })).toBe(false);
  });

  it('supports deterministic 5-second timer rotation and clean teardown', () => {
    jest.useFakeTimers();
    let index = 0;
    const total = 4;
    const timer = setInterval(() => {
      index = getNextCarouselIndex(index, total);
    }, CAROUSEL_AUTO_ADVANCE_MS);

    jest.advanceTimersByTime(CAROUSEL_AUTO_ADVANCE_MS);
    expect(index).toBe(1);

    jest.advanceTimersByTime(CAROUSEL_AUTO_ADVANCE_MS * 3);
    expect(index).toBe(0);

    clearInterval(timer);
    jest.advanceTimersByTime(CAROUSEL_AUTO_ADVANCE_MS * 2);
    expect(index).toBe(0);
    jest.useRealTimers();
  });
});

describe('Carousel timer lifecycle', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('advances every 5 seconds and stops completely after teardown', () => {
    const onTick = jest.fn();
    const stop = startCarouselTimer(onTick);
    jest.advanceTimersByTime(CAROUSEL_AUTO_ADVANCE_MS * 2);
    expect(onTick).toHaveBeenCalledTimes(2);
    stop(); // unmount, blur, background, pause or drag all run this teardown
    jest.advanceTimersByTime(CAROUSEL_AUTO_ADVANCE_MS * 5);
    expect(onTick).toHaveBeenCalledTimes(2);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('disables auto-advance on blur, background, pause, interaction and reduced motion', () => {
    const base = {
      itemCount: 3,
      isFocused: true,
      isAppActive: true,
      isPaused: false,
      isInteracting: false,
      reduceMotion: false,
    };
    expect(shouldAutoAdvanceCarousel(base)).toBe(true);
    expect(shouldAutoAdvanceCarousel({ ...base, isFocused: false })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, isAppActive: false })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, isPaused: true })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, isInteracting: true })).toBe(false);
    expect(shouldAutoAdvanceCarousel({ ...base, reduceMotion: true })).toBe(false);
  });
});
