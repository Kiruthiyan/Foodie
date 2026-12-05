import React, { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { layout } from '../theme/spacing';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  label,
  onPress,
  loading = false,
  loadingLabel,
  disabled = false,
}) => {
  const { colors } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const inactive = disabled || loading;

  const animate = (toValue: number) =>
    Animated.timing(scale, { toValue, duration: 90, useNativeDriver: true }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={inactive ? undefined : onPress}
        onPressIn={() => !inactive && animate(0.97)}
        onPressOut={() => animate(1)}
        style={[
          styles.button,
          { backgroundColor: disabled ? colors.disabled : colors.primary },
          loading && { opacity: 0.85 },
        ]}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ busy: loading, disabled: inactive }}
      >
        {loading ? (
          <View style={styles.row}>
            <ActivityIndicator color={colors.onPrimary} size="small" />
            <Text style={[styles.text, { color: colors.onPrimary }]}>{loadingLabel ?? label}</Text>
          </View>
        ) : (
          <Text style={[styles.text, { color: disabled ? colors.disabledText : colors.onPrimary }]}>
            {label}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: layout.minTouchTarget + 4,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
  },
});
