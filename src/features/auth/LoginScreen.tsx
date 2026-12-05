import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginUser, clearAuthError } from './authSlice';
import { AuthScreenLayout } from './components/AuthScreenLayout';
import { AuthField, AuthFieldHandle } from './components/AuthField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { validateLoginForm, ValidationErrors } from '../../utils/validation';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { layout } from '../../theme/spacing';
import { haptics } from '../../utils/haptics';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const DEMO_ACCOUNTS = [
  { username: 'emilys', password: 'emilyspass' },
  { username: 'michaelw', password: 'michaelwpass' },
];

export const LoginScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const { isLoading, error: authError } = useAppSelector((state) => state.auth);
  const { colors } = useTheme();
  const registered = route.params?.registered;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showDemo, setShowDemo] = useState(false);
  const passwordRef = useRef<AuthFieldHandle>(null);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleLogin = async () => {
    if (isLoading) return;
    const found = validateLoginForm({ username, password });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    dispatch(clearAuthError());
    const result = await dispatch(loginUser({ username: username.trim(), password }));
    if (loginUser.fulfilled.match(result)) haptics.success();
  };

  const clearFieldError = (field: keyof ValidationErrors) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (authError) dispatch(clearAuthError());
  };

  const selectDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    haptics.light();
    setUsername(account.username);
    setPassword(account.password);
    setErrors({});
    dispatch(clearAuthError());
  };

  return (
    <AuthScreenLayout heroMinHeight={200}>
      <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
        Welcome back
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Sign in to discover recipes and keep your favourites in one place.
      </Text>

      {registered ? (
        <View
          style={[styles.banner, { backgroundColor: colors.successLight, borderColor: colors.accentGreenBorder }]}
          accessibilityLiveRegion="polite"
        >
          <Feather name="check-circle" size={16} color={colors.success} style={styles.bannerIcon} />
          <Text style={[styles.bannerText, { color: colors.textPrimary }]}>
            Registration request sent. This is a demo service and does not save new accounts, so
            please sign in with a demo account.
          </Text>
        </View>
      ) : null}

      {authError ? (
        <View
          style={[styles.banner, { backgroundColor: colors.errorLight, borderColor: colors.errorBorder }]}
          accessibilityRole="alert"
        >
          <Feather name="alert-circle" size={16} color={colors.error} style={styles.bannerIcon} />
          <Text style={[styles.bannerText, { color: colors.error }]}>{authError}</Text>
        </View>
      ) : null}

      <AuthField
        label="Username"
        icon="user"
        value={username}
        onChangeText={(t) => {
          setUsername(t);
          clearFieldError('username');
        }}
        placeholder="Enter your username"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        blurOnSubmit={false}
        error={errors.username}
      />
      <AuthField
        ref={passwordRef}
        label="Password"
        icon="lock"
        secure
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          clearFieldError('password');
        }}
        placeholder="Enter your password"
        autoCapitalize="none"
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        error={errors.password}
      />

      <View style={styles.buttonWrap}>
        <PrimaryButton
          label="Sign In"
          loading={isLoading}
          loadingLabel="Signing in..."
          onPress={handleLogin}
        />
      </View>

      <Pressable
        style={styles.demoToggle}
        onPress={() => setShowDemo((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: showDemo }}
        accessibilityLabel="Demo accounts"
      >
        <Text style={[styles.demoLabel, { color: colors.textSecondary }]}>Demo accounts</Text>
        <Feather
          name={showDemo ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={colors.textSecondary}
        />
      </Pressable>
      {showDemo ? (
        <View style={styles.demoRow}>
          {DEMO_ACCOUNTS.map((account) => {
            const selected = username === account.username;
            return (
              <Pressable
                key={account.username}
                style={[
                  styles.demoChip,
                  {
                    backgroundColor: selected ? colors.primarySoft : colors.surface,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => selectDemo(account)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Use demo account ${account.username}`}
              >
                <Feather
                  name="user"
                  size={14}
                  color={selected ? colors.primary : colors.textSecondary}
                />
                <Text
                  style={[styles.demoChipText, { color: selected ? colors.primary : colors.textPrimary }]}
                >
                  {account.username}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Don&apos;t have an account?
        </Text>
        <Pressable
          style={styles.footerLink}
          onPress={() => navigation.navigate('SignUp')}
          accessibilityRole="link"
          accessibilityLabel="Sign Up"
        >
          <Text style={[styles.footerLinkText, { color: colors.primary }]}>Sign Up</Text>
        </Pressable>
      </View>
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '700', letterSpacing: -0.4 },
  subtitle: { fontSize: 14, lineHeight: 20, marginTop: 4, marginBottom: 18 },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  bannerIcon: { marginRight: 8, marginTop: 1 },
  bannerText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '500' },
  buttonWrap: { marginTop: 4 },
  demoToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 6,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  demoLabel: { fontSize: 13, fontWeight: '600' },
  demoRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 4 },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
  },
  demoChipText: { fontSize: 13, fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  footerText: { fontSize: 14 },
  footerLink: {
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  footerLinkText: { fontSize: 14, fontWeight: '700' },
});
