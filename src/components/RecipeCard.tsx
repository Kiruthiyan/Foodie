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
import { layout } from '../theme/spacing';

interface RecipeCardProps {
  id: string;
  title: string;
  thumbnail: string;
  category?: string;
  area?: string;
  isFavourite?: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  fullWidth?: boolean;
  horizontal?: boolean;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  title,
  thumbnail,
  category,
  area,
  isFavourite = false,
  onPress,
  onToggleFavourite,
  fullWidth = false,
  horizontal = false,
}) => {
  const { colors, radius, shadow } = useTheme();
  const { width } = useWindowDimensions();
  const cardWidth = Math.max((width - 40 - 12) / 2, 130);

  const [imageError, setImageError] = useState(false);
  const cardScale = useRef(new Animated.Value(1)).current;
  const heartScale = useRef(new Animated.Value(1)).current;

  const handleCardPressIn = () => {
    Animated.timing(cardScale, {
      toValue: 0.98,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handleCardPressOut = () => {
    Animated.timing(cardScale, {
      toValue: 1,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handleHeartPress = () => {
    Animated.sequence([
      Animated.timing(heartScale, { toValue: 1.2, duration: 90, useNativeDriver: true }),
      Animated.timing(heartScale, { toValue: 1, duration: 90, useNativeDriver: true }),
    ]).start();
    onToggleFavourite();
  };

  const showPlaceholder = !thumbnail || imageError;

  if (horizontal) {
    return (
      <Animated.View
        style={[
          styles.horizontalCardWrapper,
          { transform: [{ scale: cardScale }] },
        ]}
      >
        <Pressable
          onPress={onPress}
          onPressIn={handleCardPressIn}
          onPressOut={handleCardPressOut}
          style={[
            styles.horizontalCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.card,
              ...shadow.soft,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Recipe: ${title}${category ? `, ${category}` : ''}`}
        >
          <View
            style={[
              styles.horizontalImageContainer,
              { backgroundColor: colors.backgroundSecondary },
            ]}
          >
            {showPlaceholder ? (
              <View style={styles.imageFallback}>
                <Feather name="image" size={24} color={colors.textMuted} />
              </View>
            ) : (
              <Image
                source={{ uri: thumbnail }}
                style={styles.horizontalImage}
                resizeMode="cover"
                onError={() => setImageError(true)}
              />
            )}
          </View>

          <View style={styles.horizontalContent}>
            <Text style={[styles.horizontalTitle, { color: colors.textPrimary }]} numberOfLines={2}>
              {title}
            </Text>

            {(category || area) ? (
              <View style={styles.horizontalMetaRow}>
                {category ? (
                  <View
                    style={[
                      styles.categoryTag,
                      {
                        backgroundColor: colors.accentGreenBg,
                        borderColor: colors.accentGreenBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.categoryTagText, { color: colors.accentGreenDark }]}
                      numberOfLines={1}
                    >
                      {category}
                    </Text>
                  </View>
                ) : null}
                {area ? (
                  <Text style={[styles.areaText, { color: colors.textSecondary }]} numberOfLines={1}>
                    {area}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>

          <Animated.View style={[styles.horizontalHeartWrapper, { transform: [{ scale: heartScale }] }]}>
            <Pressable
              onPress={handleHeartPress}
              style={styles.heartTouchTarget}
              accessibilityRole="button"
              accessibilityState={{ selected: isFavourite }}
              accessibilityLabel={
                isFavourite ? `Remove ${title} from favourites` : `Add ${title} to favourites`
              }
            >
              <View
                style={[
                  styles.heartCircle,
                  {
                    backgroundColor: isFavourite ? colors.primary : colors.backgroundSecondary,
                    borderColor: isFavourite ? colors.primary : colors.border,
                  },
                ]}
              >
                <Feather
                  name="heart"
                  size={16}
                  color={isFavourite ? colors.textInverse : colors.textSecondary}
                />
                {isFavourite && (
                  <View style={[styles.savedCheckBadge, { backgroundColor: colors.accentGreen }]}>
                    <Feather name="check" size={8} color={colors.textInverse} />
                  </View>
                )}
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        { width: cardWidth, transform: [{ scale: cardScale }] },
        fullWidth && styles.cardWrapperFull,
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handleCardPressIn}
        onPressOut={handleCardPressOut}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.card,
            ...shadow.soft,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Recipe: ${title}${category ? `, ${category}` : ''}`}
      >
        <View style={[styles.imageContainer, { backgroundColor: colors.backgroundSecondary }]}>
          {showPlaceholder ? (
            <View style={styles.imageFallback}>
              <Feather name="image" size={28} color={colors.textMuted} />
            </View>
          ) : (
            <Image
              source={{ uri: thumbnail }}
              style={styles.image}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          )}

          {/* Floating Heart Button with >=48dp touch target */}
          <Animated.View style={[styles.heartButtonWrapper, { transform: [{ scale: heartScale }] }]}>
            <Pressable
              onPress={handleHeartPress}
              style={styles.heartTouchTarget}
              accessibilityRole="button"
              accessibilityState={{ selected: isFavourite }}
              accessibilityLabel={
                isFavourite ? `Remove ${title} from favourites` : `Add ${title} to favourites`
              }
            >
              <View
                style={[
                  styles.heartFloatingCircle,
                  {
                    backgroundColor: isFavourite
                      ? colors.primary
                      : 'rgba(255, 255, 255, 0.94)',
                  },
                ]}
              >
                <Feather
                  name="heart"
                  size={16}
                  color={isFavourite ? colors.textInverse : '#1C1917'}
                />
                {isFavourite && (
                  <View style={[styles.savedCheckBadge, { backgroundColor: colors.accentGreen }]}>
                    <Feather name="check" size={8} color={colors.textInverse} />
                  </View>
                )}
              </View>
            </Pressable>
          </Animated.View>
        </View>

        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
            {title}
          </Text>

          {(category || area) ? (
            <View style={styles.tagRow}>
              {category ? (
                <View
                  style={[
                    styles.categoryTag,
                    {
                      backgroundColor: colors.accentGreenBg,
                      borderColor: colors.accentGreenBorder,
                    },
                  ]}
                >
                  <Text
                    style={[styles.categoryTagText, { color: colors.accentGreenDark }]}
                    numberOfLines={1}
                  >
                    {category}
                  </Text>
                </View>
              ) : null}
              {area ? (
                <Text style={[styles.areaText, { color: colors.textSecondary }]} numberOfLines={1}>
                  {area}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    marginBottom: 14,
  },
  cardWrapperFull: {
    width: '100%',
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 4 / 3.4,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartButtonWrapper: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  heartTouchTarget: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartFloatingCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 3,
  },
  heartCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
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
  content: {
    padding: 10,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  categoryTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  categoryTagText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  areaText: {
    fontSize: 11,
    fontWeight: '500',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  horizontalCardWrapper: {
    width: '100%',
    marginBottom: 12,
  },
  horizontalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 10,
  },
  horizontalImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
  },
  horizontalImage: {
    width: '100%',
    height: '100%',
  },
  horizontalContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
    justifyContent: 'center',
  },
  horizontalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  horizontalTitle: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  horizontalHeartWrapper: {
    marginLeft: 2,
  },
});
