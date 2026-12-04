import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  AppState,
  AppStateStatus,
  AccessibilityInfo,
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { MealSummary } from '../api/mealDbApi';
import { useTheme } from '../theme/ThemeContext';
import { spacing, layout } from '../theme/spacing';
import {
  CAROUSEL_AUTO_ADVANCE_MS,
  getNextCarouselIndex,
  shouldAutoAdvanceCarousel,
} from './carouselUtils';

interface FeaturedCarouselProps {
  meals: MealSummary[];
  favouriteIds: Set<string>;
  selectedCategory: string;
  onPressRecipe: (recipeId: string) => void;
  onToggleFavourite: (meal: MealSummary) => void;
}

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

  const cardWidth = Math.max(windowWidth - 40, 260);
  const flatListRef = useRef<FlatList<MealSummary>>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const heartScaleAnim = useRef(new Animated.Value(1)).current;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');
  const [reduceMotion, setReduceMotion] = useState(false);

  // Respect system reduced-motion setting
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReduceMotion(enabled);
    });
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  // Track foreground/background app state
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      setIsAppActive(nextState === 'active');
    });
    return () => sub.remove();
  }, []);

  // Reset to first slide when category or dataset changes
  useEffect(() => {
    setActiveIndex(0);
    if (meals.length > 0) {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }
  }, [selectedCategory, meals.length]);

  const canAutoAdvance = shouldAutoAdvanceCarousel({
    itemCount: meals.length,
    isFocused,
    isAppActive,
    isPaused,
    isInteracting,
    reduceMotion,
  });

  // Animate active dot indicator on slide change
  useEffect(() => {
    if (reduceMotion) {
      progressAnim.setValue(1);
      return;
    }
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start();
  }, [activeIndex, reduceMotion, progressAnim]);

  // Automatic 5s rotation with clean timer teardown
  useEffect(() => {
    if (!canAutoAdvance) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = getNextCarouselIndex(prev, meals.length);
        flatListRef.current?.scrollToOffset({
          offset: next * cardWidth,
          animated: true,
        });
        return next;
      });
    }, CAROUSEL_AUTO_ADVANCE_MS);

    return () => clearInterval(timer);
  }, [canAutoAdvance, meals.length, cardWidth]);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / cardWidth);
      const clamped = Math.max(0, Math.min(index, meals.length - 1));
      setActiveIndex(clamped);
      setIsInteracting(false);
    },
    [cardWidth, meals.length]
  );

  const handleSelectDot = (index: number) => {
    setActiveIndex(index);
    flatListRef.current?.scrollToOffset({
      offset: index * cardWidth,
      animated: !reduceMotion,
    });
  };

  const handleHeartPress = useCallback(
    (meal: MealSummary) => {
      if (!reduceMotion) {
        Animated.sequence([
          Animated.timing(heartScaleAnim, {
            toValue: 1.22,
            duration: 90,
            useNativeDriver: true,
          }),
          Animated.timing(heartScaleAnim, {
            toValue: 1,
            duration: 90,
            useNativeDriver: true,
          }),
        ]).start();
      }
      onToggleFavourite(meal);
    },
    [heartScaleAnim, onToggleFavourite, reduceMotion]
  );

  const gradientStops = useRef(
    Array.from({ length: 24 }, (_, idx) => {
      const ratio = idx / 23;
      const alpha = Number((ratio * ratio * 0.68).toFixed(3));
      return `rgba(18, 16, 14, ${alpha})`;
    })
  ).current;

  if (meals.length === 0) {
    return null;
  }

  return (
    <View style={styles.container} accessibilityRole="adjustable" accessibilityLabel="Featured recipes carousel">
      <FlatList
        ref={flatListRef}
        data={meals}
        keyExtractor={(item) => item.idMeal}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={cardWidth}
        snapToAlignment="start"
        getItemLayout={(_data, index) => ({
          length: cardWidth,
          offset: cardWidth * index,
          index,
        })}
        onScrollBeginDrag={() => setIsInteracting(true)}
        onScrollEndDrag={() => {
          // If momentum doesn't fire (slow release), resume after brief delay
          setTimeout(() => setIsInteracting(false), 150);
        }}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        renderItem={({ item }) => {
          const isFav = favouriteIds.has(item.idMeal);
          const displayCategory =
            item.strCategory || (selectedCategory !== 'All' ? selectedCategory : undefined);

          return (
            <TouchableOpacity
              style={[
                styles.slideCard,
                {
                  width: cardWidth,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => onPressRecipe(item.idMeal)}
              activeOpacity={0.92}
              accessibilityRole="button"
              accessibilityLabel={`Featured recipe: ${item.strMeal}`}
            >
              <Image
                source={{ uri: item.strMealThumb }}
                style={styles.slideImage}
                resizeMode="cover"
              />
              <View style={styles.gradientScrim} pointerEvents="none">
                {gradientStops.map((bg, idx) => (
                  <View key={idx} style={[styles.gradientStrip, { backgroundColor: bg }]} />
                ))}
              </View>

              <View style={styles.topRow}>
                <View style={[styles.featuredBadge, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.featuredBadgeText, { color: colors.textInverse }]}>
                    FEATURED
                  </Text>
                </View>

                <Animated.View style={{ transform: [{ scale: heartScaleAnim }] }}>
                  <TouchableOpacity
                    style={styles.heartTouchTarget}
                    onPress={() => handleHeartPress(item)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isFav }}
                    accessibilityLabel={
                      isFav
                        ? `Remove ${item.strMeal} from favourites`
                        : `Add ${item.strMeal} to favourites`
                    }
                  >
                    <View
                      style={[
                        styles.heartCircle,
                        {
                          backgroundColor: isFav
                            ? colors.primary
                            : 'rgba(255, 255, 255, 0.94)',
                        },
                      ]}
                    >
                      <Feather
                        name="heart"
                        size={16}
                        color={isFav ? colors.textInverse : '#1C1917'}
                      />
                      {isFav && (
                        <View
                          style={[
                            styles.savedCheckBadge,
                            { backgroundColor: colors.accentGreen },
                          ]}
                        >
                          <Feather name="check" size={8} color={colors.textInverse} />
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              </View>

              <View style={styles.bottomContent}>
                <Text style={styles.slideTitle} numberOfLines={2}>
                  {item.strMeal}
                </Text>
                {(displayCategory || item.strArea) ? (
                  <View style={styles.tagsRow}>
                    {displayCategory ? (
                      <View
                        style={[styles.categoryPill, { backgroundColor: colors.accentGreen }]}
                      >
                        <Text style={[styles.categoryText, { color: colors.textInverse }]}>
                          {displayCategory}
                        </Text>
                      </View>
                    ) : null}
                    {item.strArea ? (
                      <Text style={styles.areaText}>{item.strArea}</Text>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Pagination Dots & Pause/Resume Control */}
      {meals.length > 1 && (
        <View style={styles.controlsRow}>
          <View style={styles.dotsRow}>
            {meals.map((meal, idx) => {
              const isActive = idx === activeIndex;
              const animatedWidth = isActive
                ? progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 22],
                  })
                : 8;

              return (
                <TouchableOpacity
                  key={meal.idMeal}
                  style={styles.dotTouchTarget}
                  onPress={() => handleSelectDot(idx)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={`Go to featured recipe ${idx + 1} of ${meals.length}`}
                >
                  <Animated.View
                    style={[
                      styles.dot,
                      {
                        width: animatedWidth,
                        backgroundColor: isActive ? colors.primary : colors.border,
                      },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.pauseTouchTarget}
            onPress={() => setIsPaused((prev) => !prev)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected: isPaused }}
            accessibilityLabel={isPaused ? 'Resume featured carousel' : 'Pause featured carousel'}
          >
            <View
              style={[
                styles.pauseVisualPill,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Feather
                name={isPaused ? 'play' : 'pause'}
                size={12}
                color={colors.textPrimary}
              />
            </View>
          </TouchableOpacity>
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
    height: 172,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  gradientScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 112,
    flexDirection: 'column',
  },
  gradientStrip: {
    flex: 1,
  },
  topRow: {
    position: 'absolute',
    top: 8,
    left: 12,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featuredBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  featuredBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  heartTouchTarget: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedCheckBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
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
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 5,
  },
  categoryPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  areaText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 12,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: 4,
    minHeight: 40,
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
    minHeight: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  pauseVisualPill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
