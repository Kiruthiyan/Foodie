import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { layout } from '../theme/spacing';

interface ScreenHeaderProps {
  caption?: string;
  title: string;
  showAvatar?: boolean;
  avatarUrl?: string;
  onAvatarPress?: () => void;
  rightAction?: React.ReactNode;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  caption,
  title,
  showAvatar = false,
  avatarUrl,
  onAvatarPress,
  rightAction,
}) => {
  const { colors, typography } = useTheme();

  return (
    <View style={[styles.header, { backgroundColor: colors.background }]}>
      <View style={styles.textContainer}>
        {caption ? (
          <Text style={[typography.caption, styles.caption, { color: colors.textSecondary }]}>
            {caption}
          </Text>
        ) : null}
        <Text style={[typography.h1, { color: colors.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {showAvatar ? (
        <TouchableOpacity
          style={styles.avatarButton}
          onPress={onAvatarPress}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Profile"
        >
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              style={[styles.avatarImage, { borderColor: colors.surfaceBorder }]}
            />
          ) : (
            <View
              style={[
                styles.avatarFallback,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.primaryBorder,
                },
              ]}
            >
              <Feather name="user" size={18} color={colors.primaryAccent} />
            </View>
          )}
        </TouchableOpacity>
      ) : rightAction ? (
        <View style={styles.rightAction}>{rightAction}</View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    minHeight: layout.headerHeight,
  },
  textContainer: {
    flex: 1,
    paddingRight: 12,
  },
  caption: {
    marginBottom: 4,
  },
  avatarButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: 24,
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
  rightAction: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
