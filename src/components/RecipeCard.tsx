import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Animated,
  Dimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';

const { width } = Dimensions.get('window');
// Calculate 2-column card width (padding 20 on each side + 12 gap between columns)
export const CARD_WIDTH = (width - 40 - 12) / 2;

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
  const cardScale = useRef(new Animated.Value(1)).current;
  const heartScale = useRef(new Animated.Value(1)).current;

  const handleCardPressIn = () => {
    Animated.timing(cardScale, {
      toValue: 0.97,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const handleCardPressOut = () => {
    Animated.timing(cardScale, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const handleHeartPress = () => {
    Animated.sequence([
      Animated.timing(heartScale, { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.timing(heartScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    onToggleFavourite();
  };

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
          style={styles.horizontalCard}
          accessibilityRole="button"
          accessibilityLabel={`Recipe: ${title}`}
        >
          {/* Left Thumbnail */}
          <View style={styles.horizontalImageContainer}>
            <Image source={{ uri: thumbnail }} style={styles.horizontalImage} resizeMode="cover" />
          </View>

          {/* Details */}
          <View style={styles.horizontalContent}>
            <View style={styles.tagRow}>
              {category ? (
                <View style={styles.categoryTag}>
                  <Text style={styles.categoryTagText} numberOfLines={1}>
                    {category}
                  </Text>
                </View>
              ) : null}
              {area ? (
                <Text style={styles.areaText} numberOfLines={1}>
                  {area} Cuisine
                </Text>
              ) : null}
            </View>

            <Text style={styles.horizontalTitle} numberOfLines={2}>
              {title}
            </Text>
          </View>

          {/* Heart Button */}
          <Animated.View style={[styles.horizontalHeartWrapper, { transform: [{ scale: heartScale }] }]}>
            <Pressable
              onPress={handleHeartPress}
              style={[styles.heartButton, isFavourite && styles.heartButtonActive]}
              accessibilityRole="button"
              accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather
                name="heart"
                size={16}
                color={isFavourite ? colors.primary : colors.textPrimary}
              />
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
        { transform: [{ scale: cardScale }] },
        fullWidth && styles.cardWrapperFull,
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handleCardPressIn}
        onPressOut={handleCardPressOut}
        style={styles.card}
        accessibilityRole="button"
        accessibilityLabel={`Recipe: ${title}`}
      >
        {/* 4:5 Aspect Ratio Image Hero */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: thumbnail }} style={styles.image} resizeMode="cover" />
          
          {/* Subtle Bottom Vignette */}
          <View style={styles.vignette} />

          {/* Floating Heart Button */}
          <Animated.View style={[styles.heartButtonWrapper, { transform: [{ scale: heartScale }] }]}>
            <Pressable
              onPress={handleHeartPress}
              style={[styles.heartButton, isFavourite && styles.heartButtonActive]}
              accessibilityRole="button"
              accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather
                name="heart"
                size={16}
                color={isFavourite ? colors.primary : colors.textPrimary}
              />
            </Pressable>
          </Animated.View>
        </View>

        {/* Content Details */}
        <View style={styles.content}>
          <View style={styles.tagRow}>
            {category ? (
              <View style={styles.categoryTag}>
                <Text style={styles.categoryTagText} numberOfLines={1}>
                  {category}
                </Text>
              </View>
            ) : null}
            {area ? (
              <Text style={styles.areaText} numberOfLines={1}>
                {area}
              </Text>
            ) : null}
          </View>

          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    width: CARD_WIDTH,
    marginBottom: 16,
  },
  cardWrapperFull: {
    width: '100%',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.soft,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 4 / 4.6,
    position: 'relative',
    backgroundColor: colors.primarySoft,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  vignette: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 36,
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  heartButtonWrapper: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  heartButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  heartButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 12,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  categoryTag: {
    backgroundColor: colors.accentGreenBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentGreen,
    textTransform: 'uppercase',
  },
  areaText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 18,
  },
  horizontalCardWrapper: {
    width: '100%',
    marginBottom: 14,
  },
  horizontalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    ...shadow.soft,
  },
  horizontalImageContainer: {
    width: 96,
    height: 96,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  horizontalImage: {
    width: '100%',
    height: '100%',
  },
  horizontalContent: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
    justifyContent: 'center',
  },
  horizontalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 20,
    marginTop: 2,
  },
  horizontalHeartWrapper: {
    paddingRight: 4,
  },
});
