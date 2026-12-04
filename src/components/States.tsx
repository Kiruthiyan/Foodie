import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Animated } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { spacing, layout } from '../theme/spacing';

interface EmptyStateProps {
  icon?: keyof typeof Feather.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'inbox',
  title,
  message,
  actionLabel,
  onAction,
}) => {
  const { colors, typography } = useTheme();

  return (
    <View style={styles.centerContainer}>
      <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
        <Feather name={icon} size={28} color={colors.primaryAccent} />
      </View>
      <Text style={[typography.h3, styles.emptyTitle, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[typography.body, styles.emptyMessage, { color: colors.textSecondary }]}>
        {message}
      </Text>
      {actionLabel && onAction && (
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={onAction}
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={[styles.actionButtonText, { color: colors.textInverse }]}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'Failed to load recipes. Please check your internet connection.',
  onRetry,
}) => {
  const { colors, typography } = useTheme();

  return (
    <View style={styles.centerContainer}>
      <View style={[styles.iconCircle, { backgroundColor: colors.errorLight }]}>
        <Feather name="alert-triangle" size={28} color={colors.error} />
      </View>
      <Text style={[typography.h3, styles.emptyTitle, { color: colors.textPrimary }]}>
        Something went wrong
      </Text>
      <Text style={[typography.body, styles.emptyMessage, { color: colors.textSecondary }]}>
        {message}
      </Text>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: colors.primary }]}
        onPress={onRetry}
        activeOpacity={0.88}
        accessibilityRole="button"
        accessibilityLabel="Retry loading"
      >
        <Feather name="refresh-cw" size={15} color={colors.textInverse} style={{ marginRight: 8 }} />
        <Text style={[styles.actionButtonText, { color: colors.textInverse }]}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
};

interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Preparing delicious recipes...',
}) => {
  const { colors, typography } = useTheme();

  return (
    <View style={styles.centerContainer} accessibilityRole="progressbar" accessibilityLabel={message}>
      <ActivityIndicator size="large" color={colors.primaryAccent} />
      <Text
        style={[
          typography.body,
          styles.emptyMessage,
          { color: colors.textSecondary, marginTop: spacing.md },
        ]}
      >
        {message}
      </Text>
    </View>
  );
};

export const RecipeSkeletonGrid: React.FC<{ count?: number }> = ({ count = 4 }) => {
  const { colors, radius } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.5)).current;
  const items = Array.from({ length: count }, (_, idx) => idx);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.5,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={[styles.skeletonGrid, { opacity: pulseAnim }]}
      accessibilityLabel="Loading recipes"
    >
      {items.map((idx) => (
        <View
          key={idx}
          style={[
            styles.skeletonCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.card,
            },
          ]}
        >
          <View style={[styles.skeletonImage, { backgroundColor: colors.skeleton }]} />
          <View style={styles.skeletonContent}>
            <View style={[styles.skeletonTag, { backgroundColor: colors.skeleton }]} />
            <View style={[styles.skeletonTitle, { backgroundColor: colors.skeleton }]} />
            <View style={[styles.skeletonTitleShort, { backgroundColor: colors.skeleton }]} />
          </View>
        </View>
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    padding: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.lg,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  emptyMessage: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 290,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  actionButton: {
    flexDirection: 'row',
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.xl,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: spacing.sm,
  },
  skeletonCard: {
    width: '48%',
    marginBottom: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  skeletonImage: {
    width: '100%',
    aspectRatio: 4 / 4.2,
  },
  skeletonContent: {
    padding: 12,
    gap: 8,
  },
  skeletonTag: {
    width: '45%',
    height: 14,
    borderRadius: 6,
  },
  skeletonTitle: {
    width: '90%',
    height: 14,
    borderRadius: 6,
  },
  skeletonTitleShort: {
    width: '65%',
    height: 14,
    borderRadius: 6,
  },
});
