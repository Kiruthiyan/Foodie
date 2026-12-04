import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginUser, clearAuthError } from './authSlice';
import { FoodieLogo } from '../../components/FoodieHeader';
import { validateUsername, validatePassword } from '../../utils/validation';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, layout } from '../../theme/spacing';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const heroFoodImage = require('../../../assets/hero_food.jpg');

interface LoginScreenProps {
  navigation: {
    navigate: (screen: string) => void;
  };
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const { colors } = useTheme();
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  const [touched, setTouched] = useState({ username: false, password: false });
  const [submitted, setSubmitted] = useState(false);

  const usernameError = touched.username || submitted ? validateUsername(username) : undefined;
  const passwordError = touched.password || submitted ? validatePassword(password) : undefined;

  const handleLogin = async () => {
    if (isLoading) return;
    setSubmitted(true);
    const uErr = validateUsername(username);
    const pErr = validatePassword(password);
    if (uErr || pErr) {
      return;
    }
    dispatch(clearAuthError());
    await dispatch(loginUser({ username: username.trim(), password }));
  };

  const handleSelectDemo = (demoUser: string, demoPass: string) => {
    setUsername(demoUser);
    setPassword(demoPass);
    setTouched({ username: false, password: false });
    setSubmitted(false);
    dispatch(clearAuthError());
  };

  const heroHeight = Math.min(Math.max(screenHeight * 0.2, 128), 180);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { minHeight: screenHeight }]}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Hero Banner with Real Food Photography */}
          <ImageBackground
            source={heroFoodImage}
            style={[styles.heroBackground, { height: heroHeight }]}
            resizeMode="cover"
          >
            <View style={[styles.heroOverlay, { backgroundColor: colors.overlay }]}>
              <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeHeader}>
                <View style={styles.brandContainer}>
                  <FoodieLogo size="large" showTagline={true} onDarkBackground={true} />
                </View>
              </SafeAreaView>
            </View>
          </ImageBackground>

          {/* Bottom Sheet */}
          <View
            style={[
              styles.bottomSheet,
              {
                backgroundColor: colors.background,
                paddingBottom: Math.max(insets.bottom, 16) + spacing.md,
              },
            ]}
          >
            <Text style={[styles.welcomeTitle, { color: colors.textPrimary }]}>Welcome back</Text>
            <Text style={[styles.welcomeSubtitle, { color: colors.textSecondary }]}>
              Sign in to discover recipes and save your favourites.
            </Text>

            {/* Global Error Banner */}
            {error && (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.errorLight,
                    borderColor: colors.errorBorder,
                  },
                ]}
                accessibilityRole="alert"
              >
                <Feather
                  name="alert-circle"
                  size={16}
                  color={colors.error}
                  style={{ marginRight: 8 }}
                />
                <Text style={[styles.errorBannerText, { color: colors.error }]}>{error}</Text>
              </View>
            )}

            {/* Username Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Username</Text>
              <View
                style={[
                  styles.pillInputBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: usernameError ? colors.error : colors.surfaceBorder,
                  },
                  !!usernameError && { backgroundColor: colors.errorLight },
                ]}
              >
                <Feather
                  name="user"
                  size={18}
                  color={usernameError ? colors.error : colors.textMuted}
                  style={styles.inputLeftIcon}
                />
                <TextInput
                  style={[styles.textInputField, { color: colors.textPrimary }]}
                  value={username}
                  onChangeText={(text) => {
                    setUsername(text);
                    if (error) dispatch(clearAuthError());
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, username: true }))}
                  placeholder="Enter username"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  accessibilityLabel="Username"
                />
              </View>
              {usernameError ? (
                <View style={styles.errorRow}>
                  <Feather
                    name="alert-circle"
                    size={13}
                    color={colors.error}
                    style={{ marginRight: 4 }}
                  />
                  <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                    {usernameError}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Password</Text>
              <View
                style={[
                  styles.pillInputBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: passwordError ? colors.error : colors.surfaceBorder,
                  },
                  !!passwordError && { backgroundColor: colors.errorLight },
                ]}
              >
                <Feather
                  name="lock"
                  size={18}
                  color={passwordError ? colors.error : colors.textMuted}
                  style={styles.inputLeftIcon}
                />
                <TextInput
                  style={[styles.textInputField, { color: colors.textPrimary }]}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (error) dispatch(clearAuthError());
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  placeholder="Enter password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                  accessibilityLabel="Password"
                />
                <TouchableOpacity
                  style={styles.eyeToggle}
                  onPress={() => setShowPassword((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Feather
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={18}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
              {passwordError ? (
                <View style={styles.errorRow}>
                  <Feather
                    name="alert-circle"
                    size={13}
                    color={colors.error}
                    style={{ marginRight: 4 }}
                  />
                  <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                    {passwordError}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Log in Button */}
            <TouchableOpacity
              style={[
                styles.logInButton,
                {
                  backgroundColor: colors.primary,
                  opacity: isLoading ? 0.75 : 1,
                },
              ]}
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityState={{ busy: isLoading, disabled: isLoading }}
              accessibilityLabel="Log in"
            >
              {isLoading ? (
                <View style={styles.loadingBtnRow}>
                  <ActivityIndicator color={colors.textInverse} size="small" />
                  <Text style={[styles.logInButtonText, { color: colors.textInverse, marginLeft: 8 }]}>
                    Signing in...
                  </Text>
                </View>
              ) : (
                <Text style={[styles.logInButtonText, { color: colors.textInverse }]}>Log in</Text>
              )}
            </TouchableOpacity>

            {/* Compact Expandable Demo Accounts */}
            <View style={styles.demoSection}>
              <TouchableOpacity
                style={styles.demoToggleRow}
                onPress={() => setShowDemoAccounts((prev) => !prev)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityState={{ expanded: showDemoAccounts }}
                accessibilityLabel="Toggle demo accounts"
              >
                <Text style={[styles.demoLabel, { color: colors.textSecondary }]}>
                  Demo accounts
                </Text>
                <Feather
                  name={showDemoAccounts ? 'chevron-up' : 'chevron-down'}
                  size={15}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              {showDemoAccounts && (
                <View style={styles.demoChipsRow}>
                  <TouchableOpacity
                    style={[
                      styles.demoChip,
                      {
                        backgroundColor:
                          username === 'emilys' ? colors.primarySoft : colors.surface,
                        borderColor:
                          username === 'emilys' ? colors.primaryBorder : colors.border,
                      },
                    ]}
                    onPress={() => handleSelectDemo('emilys', 'emilyspass')}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Use Emily demo account emilys"
                  >
                    <Feather
                      name="user-check"
                      size={14}
                      color={username === 'emilys' ? colors.primaryAccent : colors.textSecondary}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[
                        styles.demoChipText,
                        {
                          color:
                            username === 'emilys' ? colors.primaryAccent : colors.textSecondary,
                        },
                      ]}
                    >
                      emilys
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.demoChip,
                      {
                        backgroundColor:
                          username === 'michaelw' ? colors.primarySoft : colors.surface,
                        borderColor:
                          username === 'michaelw' ? colors.primaryBorder : colors.border,
                      },
                    ]}
                    onPress={() => handleSelectDemo('michaelw', 'michaelwpass')}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Use Michael demo account michaelw"
                  >
                    <Feather
                      name="user-check"
                      size={14}
                      color={
                        username === 'michaelw' ? colors.primaryAccent : colors.textSecondary
                      }
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[
                        styles.demoChipText,
                        {
                          color:
                            username === 'michaelw' ? colors.primaryAccent : colors.textSecondary,
                        },
                      ]}
                    >
                      michaelw
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Register Footer */}
            <View style={styles.registerFooterRow}>
              <Text style={[styles.newHereText, { color: colors.textSecondary }]}>New here? </Text>
              <TouchableOpacity
                style={styles.registerLinkTouch}
                onPress={() => navigation.navigate('Register')}
                accessibilityRole="button"
                accessibilityLabel="Create an account"
              >
                <Text style={[styles.createAccountLink, { color: colors.primaryAccent }]}>
                  Create an account
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroBackground: {
    width: '100%',
    justifyContent: 'flex-start',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  safeHeader: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  brandContainer: {
    paddingVertical: spacing.xs,
  },
  bottomSheet: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  inputContainer: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginLeft: 2,
  },
  pillInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    minHeight: 50,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  inputLeftIcon: {
    marginRight: spacing.sm,
  },
  textInputField: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    minHeight: 48,
    paddingVertical: spacing.sm,
  },
  eyeToggle: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    marginLeft: 4,
  },
  fieldErrorText: {
    fontSize: 12,
    fontWeight: '500',
  },
  logInButton: {
    minHeight: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  loadingBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logInButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  demoSection: {
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  demoToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    gap: 6,
  },
  demoLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  demoChipsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 4,
    marginBottom: spacing.xs,
  },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: 22,
    borderWidth: 1,
  },
  demoChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  registerFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  newHereText: {
    fontSize: 14,
    fontWeight: '500',
  },
  registerLinkTouch: {
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  createAccountLink: {
    fontSize: 14,
    fontWeight: '700',
  },
});
