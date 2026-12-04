import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, typography } from '../theme';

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
  return (
    <View style={styles.header}>
      <View style={styles.textContainer}>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
        <Text style={styles.title} numberOfLines={1}>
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
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarFallback}>
              <Feather name="user" size={18} color={colors.primary} />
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
    minHeight: 56,
  },
  textContainer: {
    flex: 1,
    paddingRight: 12,
  },
  caption: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  avatarFallback: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primarySoft,
    borderWidth: 1.5,
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightAction: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
