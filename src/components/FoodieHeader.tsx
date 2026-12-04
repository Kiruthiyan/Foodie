import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { spacing, layout } from '../theme/spacing';

interface FoodieLogoProps {
  size?: 'normal' | 'large';
  showTagline?: boolean;
  onDarkBackground?: boolean;
}

export const FoodieLogo: React.FC<FoodieLogoProps> = ({
  size = 'normal',
  showTagline = false,
  onDarkBackground = false,
}) => {
  const { colors } = useTheme();
  const isLarge = size === 'large';
  const brandColor = onDarkBackground ? '#FFFFFF' : colors.primaryAccent;
  const taglineColor = onDarkBackground ? 'rgba(255, 255, 255, 0.92)' : colors.textSecondary;

  return (
    <View style={styles.brandWrapper}>
      <View style={styles.logoRow}>
        <Text style={[styles.brandText, isLarge && styles.brandTextLarge, { color: brandColor }]}>
          Food
        </Text>
        <View style={styles.iLetterWrapper}>
          <View style={[styles.leafBadge, isLarge && styles.leafBadgeLarge]}>
            <View
              style={[
                styles.leafShape,
                isLarge && styles.leafShapeLarge,
                { backgroundColor: colors.accentGreen },
              ]}
            />
          </View>
          <Text style={[styles.brandText, isLarge && styles.brandTextLarge, { color: brandColor }]}>
            i
          </Text>
        </View>
        <Text style={[styles.brandText, isLarge && styles.brandTextLarge, { color: brandColor }]}>
          e
        </Text>
      </View>
      {showTagline && (
        <Text style={[styles.tagline, isLarge && styles.taglineLarge, { color: taglineColor }]}>
          Cook something great today
        </Text>
      )}
    </View>
  );
};

interface FoodieHeaderProps {
  showProfileAvatar?: boolean;
  avatarUrl?: string;
  userInitial?: string;
  onProfilePress?: () => void;
  title?: string;
  subtitle?: string;
}

export const FoodieHeader: React.FC<FoodieHeaderProps> = ({
  showProfileAvatar = false,
  avatarUrl,
  userInitial = 'U',
  onProfilePress,
  title,
  subtitle,
}) => {
  const { colors, typography } = useTheme();

  return (
    <View style={[styles.headerContainer, { backgroundColor: colors.background }]}>
      <View style={styles.topRow}>
        <FoodieLogo showTagline={false} />
        {showProfileAvatar && (
          <TouchableOpacity
            style={styles.avatarButton}
            onPress={onProfilePress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Open user profile"
          >
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                style={[
                  styles.avatarImage,
                  {
                    borderColor: colors.surfaceBorder,
                    backgroundColor: colors.backgroundSecondary,
                  },
                ]}
              />
            ) : (
              <View
                style={[
                  styles.avatarFallback,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.surfaceBorder,
                  },
                ]}
              >
                <Text style={[styles.avatarInitialText, { color: colors.primaryAccent }]}>
                  {userInitial}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>

      {(title || subtitle) && (
        <View style={styles.titleSection}>
          {subtitle && (
            <Text style={[typography.captionBold, styles.headerSubtitle, { color: colors.textMuted }]}>
              {subtitle}
            </Text>
          )}
          {title && (
            <Text style={[typography.h2, styles.headerTitle, { color: colors.textPrimary }]}>
              {title}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  brandWrapper: {
    alignItems: 'flex-start',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  brandText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandTextLarge: {
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.7,
  },
  iLetterWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leafBadge: {
    position: 'absolute',
    top: -4,
    right: -2,
    zIndex: 2,
  },
  leafBadgeLarge: {
    top: -7,
    right: -4,
  },
  leafShape: {
    width: 8,
    height: 11,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 8,
    transform: [{ rotate: '25deg' }],
  },
  leafShapeLarge: {
    width: 11,
    height: 15,
    borderTopLeftRadius: 10,
    borderBottomRightRadius: 10,
    transform: [{ rotate: '28deg' }],
  },
  tagline: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  taglineLarge: {
    fontSize: 14,
    marginTop: 3,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: layout.minTouchTarget,
  },
  avatarButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialText: {
    fontSize: 15,
    fontWeight: '700',
  },
  titleSection: {
    marginTop: spacing.xs,
  },
  headerSubtitle: {
    fontSize: 11,
    letterSpacing: 0.7,
  },
  headerTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    marginTop: 2,
  },
});
