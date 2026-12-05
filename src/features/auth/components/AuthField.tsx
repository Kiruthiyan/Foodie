import React, { forwardRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../theme/ThemeContext';
import { layout } from '../../../theme/spacing';

interface AuthFieldProps extends TextInputProps {
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  error?: string;
  /** Adds a show/hide toggle for password fields. */
  secure?: boolean;
}

export type AuthFieldHandle = React.ComponentRef<typeof TextInput>;

export const AuthField = forwardRef<AuthFieldHandle, AuthFieldProps>(
  ({ label, icon, error, secure = false, style, ...inputProps }, ref) => {
    const { colors } = useTheme();
    const [visible, setVisible] = useState(false);
    const [focused, setFocused] = useState(false);

    const borderColor = error ? colors.error : focused ? colors.primary : colors.border;

    return (
      <View style={styles.container}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
        <View
          style={[
            styles.box,
            { backgroundColor: colors.surface, borderColor },
          ]}
        >
          {icon ? (
            <Feather
              name={icon}
              size={18}
              color={error ? colors.error : colors.textSecondary}
              style={styles.icon}
            />
          ) : null}
          <TextInput
            ref={ref}
            style={[styles.input, { color: colors.textPrimary }, style]}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={label}
            secureTextEntry={secure && !visible}
            onFocus={(e) => {
              setFocused(true);
              inputProps.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              inputProps.onBlur?.(e);
            }}
            {...inputProps}
          />
          {secure ? (
            <Pressable
              style={styles.eye}
              onPress={() => setVisible((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={visible ? 'Hide password' : 'Show password'}
            >
              <Feather
                name={visible ? 'eye-off' : 'eye'}
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>
        {error ? (
          <View style={styles.errorRow} accessibilityLiveRegion="polite">
            <Feather name="alert-circle" size={13} color={colors.error} />
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          </View>
        ) : null}
      </View>
    );
  }
);
AuthField.displayName = 'AuthField';

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    minHeight: 50,
    paddingLeft: 14,
    paddingRight: 4,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    minHeight: 48,
    paddingVertical: 8,
    paddingRight: 10,
  },
  eye: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
});
