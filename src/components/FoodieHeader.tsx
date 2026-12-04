import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing, layout } from '../theme/spacing';

interface FoodieLogoProps {
  size?: 'normal' | 'large';
  showTagline?: boolean;
}

export const FoodieLogo: React.FC<FoodieLogoProps> = ({ size = 'normal', showTagline = false }) => {
  const isLarge = size === 'large';

  return (
    <View style={styles.brandWrapper}>
      <View style={styles.logoRow}>
        <Text style={[styles.brandText, isLarge && styles.brandTextLarge]}>Food</Text>
        <View style={styles.iLetterWrapper}>
          <View style={[styles.leafBadge, isLarge && styles.leafBadgeLarge]}>
            <View style={[styles.leafShape, isLarge && styles.leafShapeLarge]} />
          </View>
          <Text style={[styles.brandText, isLarge && styles.brandTextLarge]}>i</Text>
        </View>
        <Text style={[styles.brandText, isLarge && styles.brandTextLarge]}>e</Text>
      </View>
      {showTagline && (
        <Text style={[styles.tagline, isLarge && styles.taglineLarge]}>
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
  return (
    <View style={styles.headerContainer}>
      <View style={styles.topRow}>
        <FoodieLogo showTagline={false} />
        {showProfileAvatar && (
          <TouchableOpacity
            style={styles.avatarButton}
            onPress={onProfilePress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Open user profile"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitialText}>{userInitial}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>

      {(title || subtitle) && (
        <View style={styles.titleSection}>
          {subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
          {title && <Text style={styles.headerTitle}>{title}</Text>}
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
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.6,
  },
  brandTextLarge: {
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
  },
  iLetterWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leafBadge: {
    position: 'absolute',
    top: -5,
    right: -2,
    zIndex: 2,
  },
  leafBadgeLarge: {
    top: -8,
    right: -4,
  },
  leafShape: {
    width: 8,
    height: 11,
    backgroundColor: colors.accentGreen,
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
    ...typography.caption,
    color: colors.textSecondary,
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
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: layout.minTouchTarget,
  },
  avatarButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.backgroundSecondary,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  avatarInitialText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
  },
  titleSection: {
    marginTop: spacing.sm,
  },
  headerSubtitle: {
    ...typography.captionBold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 11,
  },
  headerTitle: {
    ...typography.h2,
    fontSize: 24,
    lineHeight: 30,
    color: colors.textPrimary,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: -0.4,
  },
});
