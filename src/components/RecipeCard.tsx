import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { FavouriteButton } from './FavouriteButton';
import { haptics } from '../utils/haptics';

interface RecipeCardProps {
  id: string;
  title: string;
  thumbnail: string;
  category?: string;
  area?: string;
  isFavourite?: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  /** Compact horizontal layout (Search, Favourites). Default is the Home grid layout. */
  horizontal?: boolean;
}

const GRID_GUTTER = 12;
const SCREEN_PADDING = 20;

/** "Category · Area", tolerating missing values. */
export const formatRecipeMeta = (category?: string, area?: string): string =>
  [category, area].filter((v) => !!v && v.trim().length > 0).join(' · ');

export const RecipeCard: React.FC<RecipeCardProps> = ({
  title,
  thumbnail,
  category,
  area,
  isFavourite = false,
  onPress,
  onToggleFavourite,
  horizontal = false,
}) => {
  const { colors, radius, shadow } = useTheme();
  const { width } = useWindowDimensions();
  const gridWidth = Math.floor((width - SCREEN_PADDING * 2 - GRID_GUTTER) / 2);

  const [imageError, setImageError] = useState(false);
  const cardScale = useRef(new Animated.Value(1)).current;

  const animateScale = (toValue: number) =>
    Animated.timing(cardScale, { toValue, duration: 100, useNativeDriver: true }).start();

  const handlePress = () => {
    haptics.light();
    onPress();
  };

  const showPlaceholder = !thumbnail || imageError;
  const meta = formatRecipeMeta(category, area);

  const image = showPlaceholder ? (
    <View style={styles.imageFallback}>
      <Feather name="image" size={horizontal ? 24 : 28} color={colors.textMuted} />
    </View>
  ) : (
    <Image
      source={{ uri: thumbnail }}
      style={styles.fill}
      resizeMode="cover"
      onError={() => setImageError(true)}
    />
  );

  const cardStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    ...shadow.soft,
  };

  if (horizontal) {
    return (
      <Animated.View style={[styles.horizontalWrapper, { transform: [{ scale: cardScale }] }]}>
        <Pressable
          onPress={handlePress}
          onPressIn={() => animateScale(0.98)}
          onPressOut={() => animateScale(1)}
          style={[styles.horizontalCard, cardStyle]}
          accessibilityRole="button"
          accessibilityLabel={`Recipe: ${title}${meta ? `, ${meta}` : ''}`}
        >
          <View
            style={[styles.thumb, { backgroundColor: colors.backgroundSecondary }]}
          >
            {image}
          </View>
          <View style={styles.horizontalContent}>
            <Text
              style={[styles.horizontalTitle, { color: colors.textPrimary }]}
              numberOfLines={2}
              maxFontSizeMultiplier={1.4}
            >
              {title}
            </Text>
            {meta ? (
              <Text
                style={[styles.meta, { color: colors.textSecondary }]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
              >
                {meta}
              </Text>
            ) : null}
          </View>
          <FavouriteButton isFavourite={isFavourite} title={title} onPress={onToggleFavourite} />
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[styles.gridWrapper, { width: gridWidth, transform: [{ scale: cardScale }] }]}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={() => animateScale(0.98)}
        onPressOut={() => animateScale(1)}
        style={[styles.gridCard, cardStyle]}
        accessibilityRole="button"
        accessibilityLabel={`Recipe: ${title}${meta ? `, ${meta}` : ''}`}
      >
        <View style={[styles.gridImage, { backgroundColor: colors.backgroundSecondary }]}>
          {image}
          <View style={styles.gridHeart}>
            <FavouriteButton
              isFavourite={isFavourite}
              title={title}
              onPress={onToggleFavourite}
              overImage
            />
          </View>
        </View>
        {/* Fixed-height content block keeps every card in a row identical. */}
        <View style={styles.gridContent}>
          <Text
            style={[styles.gridTitle, { color: colors.textPrimary }]}
            numberOfLines={2}
            maxFontSizeMultiplier={1.2}
          >
            {title}
          </Text>
          <Text
            style={[styles.meta, { color: colors.textSecondary }]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
          >
            {meta || ' '}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  fill: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },

  // Grid (Home)
  gridWrapper: {
    marginBottom: 12,
  },
  gridCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  gridImage: {
    width: '100%',
    aspectRatio: 4 / 3,
  },
  gridHeart: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  gridContent: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
    minHeight: 72,
    gap: 2,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
    minHeight: 38,
  },

  // Horizontal (Search / Favourites)
  horizontalWrapper: {
    width: '100%',
    marginBottom: 12,
  },
  horizontalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 10,
    minHeight: 100,
  },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
  },
  horizontalContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 4,
    justifyContent: 'center',
    gap: 4,
  },
  horizontalTitle: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
});
