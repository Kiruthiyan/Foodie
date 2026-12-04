import React, { useRef } from 'react';
import {
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Pressable,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
} from 'react-native';
import { colors, radius, typography } from '../theme';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'text' | 'dangerOutline';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
  accessibilityLabel?: string;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  fullWidth = true,
  accessibilityLabel,
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.timing(scale, {
      toValue: 0.97,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scale, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isDangerOutline = variant === 'dangerOutline';
  const isText = variant === 'text';

  const buttonStyles: StyleProp<ViewStyle> = [
    styles.baseButton,
    fullWidth && styles.fullWidth,
    isPrimary && styles.primaryButton,
    isSecondary && styles.secondaryButton,
    isDangerOutline && styles.dangerOutlineButton,
    isText && styles.textButton,
    (disabled || loading) && styles.disabledButton,
    style,
  ];

  const labelStyles: StyleProp<TextStyle> = [
    styles.baseText,
    isPrimary && styles.primaryText,
    isSecondary && styles.secondaryText,
    isDangerOutline && styles.dangerText,
    isText && styles.linkText,
    disabled && styles.disabledText,
    textStyle,
  ];

  const spinnerColor = isPrimary
    ? colors.textInverse
    : isDangerOutline
    ? colors.danger
    : colors.primary;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, fullWidth && styles.fullWidth]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        style={buttonStyles}
      >
        {loading ? (
          <ActivityIndicator size="small" color={spinnerColor} />
        ) : (
          <View style={styles.contentRow}>
            {icon && <View style={styles.iconWrapper}>{icon}</View>}
            <Text style={labelStyles}>{title}</Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  baseButton: {
    minHeight: 52,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  dangerOutlineButton: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.dangerBorder,
  },
  textButton: {
    minHeight: 44,
    backgroundColor: 'transparent',
    paddingHorizontal: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    marginRight: 8,
  },
  baseText: {
    ...typography.button,
    fontSize: 15,
  },
  primaryText: {
    color: colors.textInverse,
    fontWeight: '700',
  },
  secondaryText: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  dangerText: {
    color: colors.danger,
    fontWeight: '700',
  },
  linkText: {
    color: colors.primary,
    fontWeight: '700',
  },
  disabledText: {
    color: colors.textMuted,
  },
});
