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
import { useTheme } from '../theme/ThemeContext';
import { layout } from '../theme/spacing';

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
  const { colors, radius, typography } = useTheme();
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
    { borderRadius: radius.button },
    fullWidth && styles.fullWidth,
    isPrimary && { backgroundColor: colors.primary },
    isSecondary && {
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    isDangerOutline && {
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.dangerBorder,
    },
    isText && styles.textButton,
    (disabled || loading) && styles.disabledButton,
    style,
  ];

  const labelStyles: StyleProp<TextStyle> = [
    typography.button,
    isPrimary && { color: colors.textInverse, fontWeight: '700' },
    isSecondary && { color: colors.textPrimary, fontWeight: '600' },
    isDangerOutline && { color: colors.danger, fontWeight: '700' },
    isText && { color: colors.primaryAccent, fontWeight: '700' },
    disabled && { color: colors.textMuted },
    textStyle,
  ];

  const spinnerColor = isPrimary
    ? colors.textInverse
    : isDangerOutline
    ? colors.danger
    : colors.primaryAccent;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, fullWidth && styles.fullWidth]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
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
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  textButton: {
    minHeight: layout.minTouchTarget,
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
});
