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
  Alert,
  ImageBackground,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { FoodieLogo } from '../../components/FoodieHeader';
import { authService } from './authService';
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

interface RegisterScreenProps {
  navigation: {
    navigate: (screen: string) => void;
    goBack: () => void;
  };
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const { height: screenHeight } = useWindowDimensions();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const firstNameError = submitted ? validateName(firstName, 'First name') : undefined;
  const lastNameError = submitted ? validateName(lastName, 'Last name') : undefined;
  const usernameError = submitted ? validateUsername(username) : undefined;
  const emailError = submitted ? validateEmail(email) : undefined;
  const passwordError = submitted ? validatePassword(password) : undefined;

  const handleRegister = async () => {
    if (isLoading) return;
    setSubmitted(true);
    setError(null);

    const fErr = validateName(firstName, 'First name');
    const lErr = validateName(lastName, 'Last name');
    const uErr = validateUsername(username);
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);

    if (fErr || lErr || uErr || eErr || pErr) {
      return;
    }

    try {
      setIsLoading(true);
      await authService.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
      });

      setIsLoading(false);
      Alert.alert(
        'Simulated Registration Complete',
        'DummyJSON accepted the mock registration request, but does not permanently save new accounts on its server. Please sign in using a demo account (emilys or michaelw).',
        [
          {
            text: 'Back to Log in',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } catch (err: unknown) {
      setIsLoading(false);
      const msg = err instanceof Error ? err.message : 'Registration failed';
      setError(msg);
    }
  };

  const heroHeight = Math.min(Math.max(screenHeight * 0.25, 160), 220);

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
          {/* Top Hero Banner */}
          <ImageBackground
            source={heroFoodImage}
            style={[styles.heroBackground, { height: heroHeight }]}
            resizeMode="cover"
          >
            <View style={[styles.heroOverlay, { backgroundColor: colors.overlay }]}>
              <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeHeader}>
                <View style={styles.topNavigationRow}>
                  <TouchableOpacity
                    style={[styles.backCircleButton, { backgroundColor: colors.surface }]}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Back to login"
                  >
                    <Feather name="arrow-left" size={20} color={colors.textPrimary} />
                  </TouchableOpacity>
                  <View style={styles.brandContainer}>
                    <FoodieLogo size="normal" showTagline={false} onDarkBackground={true} />
                  </View>
                  <View style={styles.placeholderBox} />
                </View>
              </SafeAreaView>
            </View>
          </ImageBackground>

          {/* Bottom Sheet */}
          <View style={[styles.bottomSheet, { backgroundColor: colors.background }]}>
            <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Create account</Text>
            <Text style={[styles.screenSubtitle, { color: colors.textSecondary }]}>
              Test account registration against DummyJSON.
            </Text>

            {/* Clear Simulated Registration Notice */}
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
                size={16}
                color={colors.accentAmber}
                style={{ marginRight: 8, marginTop: 1 }}
              />
              <Text style={[styles.infoBannerText, { color: colors.textPrimary }]}>
                Demo notice: DummyJSON simulates registration and does not permanently store new accounts. Use demo credentials on the login screen to sign in.
              </Text>
            </View>

            {/* Error Banner */}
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

            {/* First & Last Name Row */}
            <View style={styles.nameRow}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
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
                      if (error) setError(null);
                    }}
                    placeholder="First name"
                    placeholderTextColor={colors.textMuted}
                    accessibilityLabel="First Name"
                  />
                </View>
                {firstNameError ? (
                  <View style={styles.errorRow}>
                    <Feather
                      name="alert-circle"
                      size={12}
                      color={colors.error}
                      style={{ marginRight: 3 }}
                    />
                    <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                      {firstNameError}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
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
                      if (error) setError(null);
                    }}
                    placeholder="Last name"
                    placeholderTextColor={colors.textMuted}
                    accessibilityLabel="Last Name"
                  />
                </View>
                {lastNameError ? (
                  <View style={styles.errorRow}>
                    <Feather
                      name="alert-circle"
                      size={12}
                      color={colors.error}
                      style={{ marginRight: 3 }}
                    />
                    <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                      {lastNameError}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {/* Username */}
            <View style={styles.inputGroup}>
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
                    if (error) setError(null);
                  }}
                  placeholder="Username"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="Username"
                />
              </View>
              {usernameError ? (
                <View style={styles.errorRow}>
                  <Feather
                    name="alert-circle"
                    size={12}
                    color={colors.error}
                    style={{ marginRight: 3 }}
                  />
                  <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                    {usernameError}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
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
                    if (error) setError(null);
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
                  <Feather
                    name="alert-circle"
                    size={12}
                    color={colors.error}
                    style={{ marginRight: 3 }}
                  />
                  <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                    {emailError}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Password</Text>
              <View
                style={[
                  styles.pillInputBox,
                  styles.pillInputBoxWithRightBtn,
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
                    if (error) setError(null);
                  }}
                  placeholder="Password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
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
                    size={12}
                    color={colors.error}
                    style={{ marginRight: 3 }}
                  />
                  <Text style={[styles.fieldErrorText, { color: colors.error }]}>
                    {passwordError}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Create Account Button */}
            <TouchableOpacity
              style={[
                styles.createButton,
                {
                  backgroundColor: colors.primary,
                  opacity: isLoading ? 0.75 : 1,
                },
              ]}
              onPress={handleRegister}
              disabled={isLoading}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityState={{ busy: isLoading, disabled: isLoading }}
              accessibilityLabel="Create account"
            >
              {isLoading ? (
                <ActivityIndicator color={colors.textInverse} size="small" />
              ) : (
                <Text style={[styles.createButtonText, { color: colors.textInverse }]}>
                  Simulate registration
                </Text>
              )}
            </TouchableOpacity>

            {/* Back to Login Footer */}
            <View style={styles.loginFooterRow}>
              <Text style={[styles.alreadyHaveText, { color: colors.textSecondary }]}>
                Already have an account?{' '}
              </Text>
              <TouchableOpacity
                style={styles.loginLinkTouch}
                onPress={() => navigation.navigate('Login')}
                accessibilityRole="button"
                accessibilityLabel="Back to Log in"
              >
                <Text style={[styles.logInLink, { color: colors.primaryAccent }]}>Log in</Text>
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
  },
  safeHeader: {
    paddingHorizontal: 20,
    paddingTop: spacing.sm,
  },
  topNavigationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backCircleButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderBox: {
    width: layout.minTouchTarget,
  },
  bottomSheet: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -24,
    paddingHorizontal: 20,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 14,
    marginBottom: spacing.md,
    lineHeight: 20,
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
  inputGroup: {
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
    paddingHorizontal: spacing.md,
  },
  pillInputBoxWithRightBtn: {
    paddingRight: spacing.xs,
  },
  inputLeftIcon: {
    marginRight: 10,
  },
  textInputField: {
    flex: 1,
    fontSize: 15,
    minHeight: 48,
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
  createButton: {
    minHeight: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  loginFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.md,
  },
  alreadyHaveText: {
    fontSize: 14,
    fontWeight: '500',
  },
  loginLinkTouch: {
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  logInLink: {
    fontSize: 14,
    fontWeight: '700',
  },
});
