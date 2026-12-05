import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  AppState,
  AppStateStatus,
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from '@react-navigation/native';
import { MealSummary } from '../api/mealDbApi';
import { useTheme } from '../theme/ThemeContext';
import { spacing, layout } from '../theme/spacing';
import { FavouriteButton } from './FavouriteButton';
import { formatRecipeMeta } from './RecipeCard';
import { haptics } from '../utils/haptics';
import { useReducedMotion } from '../utils/useReducedMotion';
import {
  buildLoopedItems,
  getLoopJumpPosition,
  loopPositionToIndex,
  startCarouselTimer,
  shouldAutoAdvanceCarousel,
} from './carouselUtils';

interface FeaturedCarouselProps {
  meals: MealSummary[];
  favouriteIds: Set<string>;
  selectedCategory: string;
  onPressRecipe: (recipeId: string) => void;
  onToggleFavourite: (meal: MealSummary) => void;
}

const SLIDE_HEIGHT = 176;
const SIDE_PADDING = 20;

const Slide: React.FC<{
  meal: MealSummary;
  width: number;
  isFav: boolean;
  selectedCategory: string;
  onPress: () => void;
  onToggleFavourite: () => void;
}> = ({ meal, width, isFav, selectedCategory, onPress, onToggleFavourite }) => {
  const { colors } = useTheme();
  const [imageError, setImageError] = useState(false);
  const category = meal.strCategory || (selectedCategory !== 'All' ? selectedCategory : undefined);
  const meta = formatRecipeMeta(category, meal.strArea);

  return (
    <View style={{ width, height: SLIDE_HEIGHT }}>
      <Pressable
        style={[
          styles.slideCard,
          { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
        ]}
        onPress={() => {
          haptics.light();
          onPress();
        }}
        accessibilityRole="button"
        accessibilityLabel={`Featured recipe: ${meal.strMeal}${meta ? `, ${meta}` : ''}`}
      >
        {imageError || !meal.strMealThumb ? (
          <View style={styles.imageFallback}>
            <Feather name="image" size={32} color={colors.textMuted} />
          </View>
        ) : (
          <Image
            source={{ uri: meal.strMealThumb }}
            style={styles.slideImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        )}
        {/* One continuous gradient: no strips, no seams. */}
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.78)']}
          locations={[0, 0.5, 1]}
          style={styles.gradient}
        />
        <View style={styles.heart}>
          <FavouriteButton
            isFavourite={isFav}
            title={meal.strMeal}
            onPress={onToggleFavourite}
            overImage
          />
        </View>
        <View style={styles.bottomContent} pointerEvents="none">
          <Text style={styles.slideTitle} numberOfLines={2}>
            {meal.strMeal}
          </Text>
          {meta ? (
            <Text style={styles.metaText} numberOfLines={1}>
              {meta}
            </Text>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
};

export const FeaturedCarousel: React.FC<FeaturedCarouselProps> = ({
  meals,
  favouriteIds,
  selectedCategory,
  onPressRecipe,
  onToggleFavourite,
}) => {
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const isFocused = useIsFocused();
  const reduceMotion = useReducedMotion();

  const slideWidth = Math.max(windowWidth - SIDE_PADDING * 2, 260);
  const count = meals.length;
  const isLooping = count > 1;
  const loopedMeals = useMemo(() => buildLoopedItems(meals), [meals]);
  const startPosition = isLooping ? 1 : 0;

  const listRef = useRef<FlatList<MealSummary>>(null);
  const positionRef = useRef(startPosition);
  const draggingRef = useRef(false);
  const dragEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progress = useRef(new Animated.Value(1)).current;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');

  // Remount the list (and reset position) when the dataset changes, e.g. category switch.
  const listKey = useMemo(() => meals.map((m) => m.idMeal).join('|'), [meals]);
  useEffect(() => {
    positionRef.current = startPosition;
    setActiveIndex(0);
  }, [listKey, startPosition]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      setIsAppActive(next === 'active');
    });
    return () => sub.remove();
  }, []);

  // Clear every pending timer on unmount.
  useEffect(
    () => () => {
      if (dragEndTimerRef.current) clearTimeout(dragEndTimerRef.current);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    },
    []
  );

  const canAutoAdvance = shouldAutoAdvanceCarousel({
    itemCount: count,
    isFocused,
    isAppActive,
    isPaused,
    isInteracting,
    reduceMotion,
  });

  // Subtle active-dot animation
  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: 300, useNativeDriver: false }).start();
  }, [activeIndex, reduceMotion, progress]);

  /** Called whenever a scroll finishes: jump off cloned edges and sync the active dot. */
  const settle = useCallback(
    (offsetX: number, fromUser: boolean) => {
      const raw = Math.round(offsetX / slideWidth);
      const position = Math.max(0, Math.min(raw, loopedMeals.length - 1));
      const jumpTo = getLoopJumpPosition(position, count);
      const resolved = jumpTo ?? position;
      if (jumpTo !== null) {
        listRef.current?.scrollToOffset({ offset: jumpTo * slideWidth, animated: false });
      }
      const nextIndex = loopPositionToIndex(resolved, count);
      const changed = resolved !== positionRef.current;
      positionRef.current = resolved;
      setActiveIndex(nextIndex);
      if (fromUser && changed) haptics.light();
    },
    [slideWidth, loopedMeals.length, count]
  );

  const goToPosition = useCallback(
    (position: number, animated: boolean) => {
      draggingRef.current = false; // programmatic scroll: never trigger the manual-swipe haptic
      listRef.current?.scrollToOffset({ offset: position * slideWidth, animated });
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      // Fallback in case no momentum event fires after a programmatic scroll.
      settleTimerRef.current = setTimeout(
        () => settle(position * slideWidth, false),
        animated ? 500 : 0
      );
    },
    [slideWidth, settle]
  );

  // Auto-advance every 5s; timer is torn down whenever conditions stop holding.
  useEffect(() => {
    if (!canAutoAdvance) return;
    return startCarouselTimer(() => goToPosition(positionRef.current + 1, true));
  }, [canAutoAdvance, goToPosition]);

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    const fromUser = draggingRef.current;
    draggingRef.current = false;
    settle(event.nativeEvent.contentOffset.x, fromUser);
    setIsInteracting(false);
  };

  const handleSelectDot = (index: number) => {
    if (index === activeIndex) return;
    haptics.light();
    goToPosition(index + (isLooping ? 1 : 0), !reduceMotion);
  };

  if (count === 0) return null;

  return (
    <View style={styles.container}>
      <FlatList
        key={listKey}
        ref={listRef}
        data={loopedMeals}
        keyExtractor={(item, index) => `${item.idMeal}-${index}`}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={slideWidth}
        snapToAlignment="start"
        disableIntervalMomentum
        initialScrollIndex={startPosition}
        getItemLayout={(_data, index) => ({
          length: slideWidth,
          offset: slideWidth * index,
          index,
        })}
        scrollEnabled={isLooping}
        onScrollBeginDrag={() => {
          draggingRef.current = true;
          if (dragEndTimerRef.current) clearTimeout(dragEndTimerRef.current);
          setIsInteracting(true);
        }}
        onScrollEndDrag={() => {
          // Resume automatic rotation shortly after release if no momentum follows.
          if (dragEndTimerRef.current) clearTimeout(dragEndTimerRef.current);
          dragEndTimerRef.current = setTimeout(() => setIsInteracting(false), 600);
        }}
        onMomentumScrollEnd={handleScrollEnd}
        renderItem={({ item }) => (
          <Slide
            meal={item}
            width={slideWidth}
            isFav={favouriteIds.has(item.idMeal)}
            selectedCategory={selectedCategory}
            onPress={() => onPressRecipe(item.idMeal)}
            onToggleFavourite={() => onToggleFavourite(item)}
          />
        )}
      />

      {isLooping && (
        <View style={styles.controlsRow}>
          <View style={styles.dotsRow}>
            {meals.map((meal, idx) => {
              const isActive = idx === activeIndex;
              const width = isActive
                ? progress.interpolate({ inputRange: [0, 1], outputRange: [8, 22] })
                : 8;
              return (
                <Pressable
                  key={meal.idMeal}
                  style={styles.dotTouchTarget}
                  onPress={() => handleSelectDot(idx)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={`Go to featured recipe ${idx + 1} of ${count}`}
                >
                  <Animated.View
                    style={[
                      styles.dot,
                      {
                        width,
                        backgroundColor: isActive ? colors.primary : colors.border,
                      },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>

          <Pressable
            style={styles.pauseTouchTarget}
            onPress={() => setIsPaused((prev) => !prev)}
            accessibilityRole="button"
            accessibilityState={{ selected: isPaused }}
            accessibilityLabel={isPaused ? 'Resume featured carousel' : 'Pause featured carousel'}
          >
            <View
              style={[
                styles.pauseVisual,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Feather name={isPaused ? 'play' : 'pause'} size={12} color={colors.textPrimary} />
            </View>
          </Pressable>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.xs,
  },
  slideCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  slideImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
  },
  heart: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  bottomContent: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
  },
  slideTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 23,
    letterSpacing: -0.2,
  },
  metaText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  controlsRow: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    minHeight: layout.minTouchTarget,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotTouchTarget: {
    minHeight: 36,
    minWidth: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  pauseTouchTarget: {
    position: 'absolute',
    right: 0,
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  pauseVisual: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
