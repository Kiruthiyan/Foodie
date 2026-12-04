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
  Alert,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginUser, clearAuthError } from './authSlice';
import { authService } from './authService';
import { FoodieLogo } from '../../components/FoodieHeader';
import {
  validateUsername,
  validatePassword,
  validateEmail,
  validateName,
} from '../../utils/validation';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, layout } from '../../theme/spacing';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const heroFoodImage = require('../../../assets/hero_food.jpg');

type AuthMode = 'signin' | 'signup';

export const LoginScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading: isLoginLoading, error: authError } = useAppSelector((state) => state.auth);
  const { colors } = useTheme();
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  const [isRegisterLoading, setIsRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [touched, setTouched] = useState({ username: false, password: false });
  const [submitted, setSubmitted] = useState(false);

  const isSignUp = mode === 'signup';
  const isBusy = isLoginLoading || isRegisterLoading;
  const activeError = isSignUp ? registerError : authError;

  const firstNameError =
    isSignUp && submitted ? validateName(firstName, 'First name') : undefined;
  const lastNameError =
    isSignUp && submitted ? validateName(lastName, 'Last name') : undefined;
  const emailError = isSignUp && submitted ? validateEmail(email) : undefined;
  const usernameError =
    touched.username || submitted ? validateUsername(username) : undefined;
  const passwordError =
    touched.password || submitted ? validatePassword(password) : undefined;

  const handleSwitchMode = (nextMode: AuthMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSubmitted(false);
    setTouched({ username: false, password: false });
    setRegisterError(null);
    dispatch(clearAuthError());
    if (nextMode === 'signup') {
      setUsername('');
      setPassword('');
    } else if (!username) {
      setUsername('emilys');
      setPassword('emilyspass');
    }
  };

  const handleLogin = async () => {
    if (isBusy) return;
    setSubmitted(true);
    const uErr = validateUsername(username);
    const pErr = validatePassword(password);
    if (uErr || pErr) {
      return;
    }
    dispatch(clearAuthError());
    await dispatch(loginUser({ username: username.trim(), password }));
  };

  const handleRegister = async () => {
    if (isBusy) return;
    setSubmitted(true);
    setRegisterError(null);

    const fErr = validateName(firstName, 'First name');
    const lErr = validateName(lastName, 'Last name');
    const uErr = validateUsername(username);
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);

    if (fErr || lErr || uErr || eErr || pErr) {
      return;
    }

    try {
      setIsRegisterLoading(true);
      await authService.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
      });
      setIsRegisterLoading(false);
      Alert.alert(
        'Simulated Registration Complete',
        'DummyJSON accepted the mock registration request, but does not save new accounts on its server. Please sign in with a demo account.',
        [
          {
            text: 'Sign In',
            onPress: () => {
              setUsername('emilys');
              setPassword('emilyspass');
              handleSwitchMode('signin');
            },
          },
        ]
      );
    } catch (err: unknown) {
      setIsRegisterLoading(false);
      const msg = err instanceof Error ? err.message : 'Registration failed';
      setRegisterError(msg);
    }
  };

  const handleSelectDemo = (demoUser: string, demoPass: string) => {
    setUsername(demoUser);
    setPassword(demoPass);
    setTouched({ username: false, password: false });
    setSubmitted(false);
    dispatch(clearAuthError());
  };

  const heroHeight = Math.min(Math.max(screenHeight * 0.19, 120), 170);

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
                <FoodieLogo size="large" showTagline={true} onDarkBackground={true} />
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
            {/* Segmented Mode Switcher */}
            <View
              style={[
                styles.modeSwitcher,
                {
                  backgroundColor: colors.backgroundSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.modeTab,
                  !isSignUp && { backgroundColor: colors.surface },
                ]}
                onPress={() => handleSwitchMode('signin')}
                accessibilityRole="button"
                accessibilityState={{ selected: !isSignUp }}
                accessibilityLabel="Sign In mode"
              >
                <Text
                  style={[
                    styles.modeTabText,
                    { color: !isSignUp ? colors.primaryAccent : colors.textSecondary },
                  ]}
                >
                  Sign In
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modeTab,
                  isSignUp && { backgroundColor: colors.surface },
                ]}
                onPress={() => handleSwitchMode('signup')}
                accessibilityRole="button"
                accessibilityState={{ selected: isSignUp }}
                accessibilityLabel="Sign Up mode"
              >
                <Text
                  style={[
                    styles.modeTabText,
                    { color: isSignUp ? colors.primaryAccent : colors.textSecondary },
                  ]}
                >
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.welcomeTitle, { color: colors.textPrimary }]}>
              {isSignUp ? 'Create account' : 'Welcome back'}
            </Text>
            <Text style={[styles.welcomeSubtitle, { color: colors.textSecondary }]}>
              {isSignUp
                ? 'Test account registration against DummyJSON.'
                : 'Sign in to discover recipes and save your favourites.'}
            </Text>

            {isSignUp && (
              <View
                style={[
                  styles.infoBanner,
                  {
                    backgroundColor: colors.accentAmberBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Feather
                  name="info"
                  size={15}
                  color={colors.accentAmber}
                  style={{ marginRight: 8, marginTop: 1 }}
                />
                <Text style={[styles.infoBannerText, { color: colors.textPrimary }]}>
                  Demo mode: DummyJSON simulates registration without saving accounts. Use a demo account to sign in.
                </Text>
              </View>
            )}

            {/* Global Error Banner */}
            {activeError && (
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
                <Text style={[styles.errorBannerText, { color: colors.error }]}>
                  {activeError}
                </Text>
              </View>
            )}

            {/* First & Last Name (Sign Up only) */}
            {isSignUp && (
              <View style={styles.nameRow}>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>First name</Text>
                  <View
                    style={[
                      styles.pillInputBox,
                      {
                        backgroundColor: colors.surface,
                        borderColor: firstNameError ? colors.error : colors.surfaceBorder,
                      },
                      !!firstNameError && { backgroundColor: colors.errorLight },
                    ]}
                  >
                    <TextInput
                      style={[styles.textInputField, { color: colors.textPrimary }]}
                      value={firstName}
                      onChangeText={(text) => {
                        setFirstName(text);
                        if (registerError) setRegisterError(null);
                      }}
                      placeholder="First name"
                      placeholderTextColor={colors.textMuted}
                      accessibilityLabel="First Name"
                    />
                  </View>
                  {firstNameError ? (
                    <View style={styles.errorRow}>
                      <Feather name="alert-circle" size={12} color={colors.error} style={{ marginRight: 4 }} />
                      <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                        {firstNameError}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Last name</Text>
                  <View
                    style={[
                      styles.pillInputBox,
                      {
                        backgroundColor: colors.surface,
                        borderColor: lastNameError ? colors.error : colors.surfaceBorder,
                      },
                      !!lastNameError && { backgroundColor: colors.errorLight },
                    ]}
                  >
                    <TextInput
                      style={[styles.textInputField, { color: colors.textPrimary }]}
                      value={lastName}
                      onChangeText={(text) => {
                        setLastName(text);
                        if (registerError) setRegisterError(null);
                      }}
                      placeholder="Last name"
                      placeholderTextColor={colors.textMuted}
                      accessibilityLabel="Last Name"
                    />
                  </View>
                  {lastNameError ? (
                    <View style={styles.errorRow}>
                      <Feather name="alert-circle" size={12} color={colors.error} style={{ marginRight: 4 }} />
                      <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                        {lastNameError}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            )}

            {/* Username */}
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
                    if (authError) dispatch(clearAuthError());
                    if (registerError) setRegisterError(null);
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
                  <Feather name="alert-circle" size={13} color={colors.error} style={{ marginRight: 4 }} />
                  <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                    {usernameError}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Email (Sign Up only) */}
            {isSignUp && (
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Email</Text>
                <View
                  style={[
                    styles.pillInputBox,
                    {
                      backgroundColor: colors.surface,
                      borderColor: emailError ? colors.error : colors.surfaceBorder,
                    },
                    !!emailError && { backgroundColor: colors.errorLight },
                  ]}
                >
                  <Feather
                    name="mail"
                    size={18}
                    color={emailError ? colors.error : colors.textMuted}
                    style={styles.inputLeftIcon}
                  />
                  <TextInput
                    style={[styles.textInputField, { color: colors.textPrimary }]}
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (registerError) setRegisterError(null);
                    }}
                    placeholder="Email address"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    accessibilityLabel="Email Address"
                  />
                </View>
                {emailError ? (
                  <View style={styles.errorRow}>
                    <Feather name="alert-circle" size={13} color={colors.error} style={{ marginRight: 4 }} />
                    <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                      {emailError}
                    </Text>
                  </View>
                ) : null}
              </View>
            )}

            {/* Password */}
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
                    if (authError) dispatch(clearAuthError());
                    if (registerError) setRegisterError(null);
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  placeholder="Enter password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={isSignUp ? handleRegister : handleLogin}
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
                  <Feather name="alert-circle" size={13} color={colors.error} style={{ marginRight: 4 }} />
                  <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                    {passwordError}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Primary Action Button */}
            <TouchableOpacity
              style={[
                styles.primaryButton,
                {
                  backgroundColor: colors.primary,
                  opacity: isBusy ? 0.75 : 1,
                },
              ]}
              onPress={isSignUp ? handleRegister : handleLogin}
              disabled={isBusy}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityState={{ busy: isBusy, disabled: isBusy }}
              accessibilityLabel={isSignUp ? 'Simulate registration' : 'Log in'}
            >
              {isBusy ? (
                <View style={styles.loadingBtnRow}>
                  <ActivityIndicator color={colors.textInverse} size="small" />
                  <Text style={[styles.primaryButtonText, { color: colors.textInverse, marginLeft: 8 }]}>
                    {isSignUp ? 'Submitting...' : 'Signing in...'}
                  </Text>
                </View>
              ) : (
                <Text style={[styles.primaryButtonText, { color: colors.textInverse }]}>
                  {isSignUp ? 'Simulate registration' : 'Log in'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Compact Expandable Demo Accounts (Sign In mode) */}
            {!isSignUp && (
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
            )}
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
    paddingBottom: spacing.xl,
  },
  bottomSheet: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  modeSwitcher: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    marginBottom: spacing.md,
  },
  modeTab: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  welcomeTitle: {
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  infoBannerText: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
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
  nameRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  inputContainer: {
    marginBottom: spacing.sm,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 5,
    marginLeft: 2,
  },
  pillInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    minHeight: 48,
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
    paddingVertical: spacing.xs,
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
    marginTop: 4,
    marginLeft: 4,
  },
  fieldErrorText: {
    fontSize: 12,
    fontWeight: '500',
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  loadingBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryButtonText: {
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
});
