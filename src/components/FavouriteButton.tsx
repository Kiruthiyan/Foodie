import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { layout } from '../theme/spacing';
import { useReducedMotion } from '../utils/useReducedMotion';

interface FavouriteButtonProps {
  isFavourite: boolean;
  title: string;
  onPress: () => void;
  /** Visual circle size; the touch target is always at least 48dp. */
  size?: number;
  /** Use a translucent light circle when unsaved (over photography). */
  overImage?: boolean;
}

/**
 * Saved = solid tomato circle with light heart; unsaved = outlined circle with outline heart.
 * The shape change (filled vs outlined) means state is not conveyed by colour alone.
 */
export const FavouriteButton: React.FC<FavouriteButtonProps> = ({
  isFavourite,
  title,
  onPress,
  size = 36,
  overImage = false,
}) => {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  // Pop whenever the saved state changes (from any screen), not only on local taps.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduceMotion) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.25, duration: 100, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
  }, [isFavourite, reduceMotion, scale]);

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={styles.touchTarget}
      accessibilityRole="button"
      accessibilityState={{ selected: isFavourite }}
      accessibilityLabel={
        isFavourite ? `Remove ${title} from favourites` : `Add ${title} to favourites`
      }
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <View
          style={[
            styles.circle,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: isFavourite
                ? colors.primary
                : overImage
                  ? 'rgba(255,255,255,0.94)'
                  : colors.surface,
              borderColor: isFavourite ? colors.primary : overImage ? 'transparent' : colors.border,
            },
          ]}
        >
          <Feather
            name="heart"
            size={Math.round(size * 0.47)}
            color={isFavourite ? colors.onPrimary : overImage ? '#1C1C1C' : colors.textSecondary}
          />
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  touchTarget: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
