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
  Dimensions,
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
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const { height: screenHeight } = Dimensions.get('window');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const heroFoodImage = require('../../../assets/hero_food.jpg');

interface RegisterScreenProps {
  navigation: {
    navigate: (screen: string) => void;
    goBack: () => void;
  };
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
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
        firstName,
        lastName,
        username,
        email,
        password,
      });

      setIsLoading(false);
      Alert.alert(
        'Account Created',
        'Your profile was registered successfully! You can now log in using the demo credentials.',
        [
          {
            text: 'Go to Log in',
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

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Hero Banner matching Login Screen */}
          <ImageBackground
            source={heroFoodImage}
            style={styles.heroBackground}
            resizeMode="cover"
          >
            <View style={styles.heroOverlay}>
              <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeHeader}>
                <View style={styles.topNavigationRow}>
                  <TouchableOpacity
                    style={styles.backCircleButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Back to login"
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Feather name="arrow-left" size={20} color={colors.textPrimary} />
                  </TouchableOpacity>
                  <View style={styles.brandContainer}>
                    <FoodieLogo size="large" showTagline={true} />
                  </View>
                  <View style={styles.placeholderBox} />
                </View>
              </SafeAreaView>
            </View>
          </ImageBackground>

          {/* Warm Cream Bottom Sheet matching Login Screen */}
          <View style={styles.bottomSheet}>
            <Text style={styles.screenTitle}>Create account</Text>
            <Text style={styles.screenSubtitle}>
              Join Foodie to save your favorite dishes and explore recipes.
            </Text>

            {/* Error Banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Feather name="alert-circle" size={16} color={colors.error} style={{ marginRight: 8 }} />
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            )}

            {/* First & Last Name Row */}
            <View style={styles.nameRow}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <View style={[styles.pillInputBox, !!firstNameError && styles.pillInputBoxError]}>
                  <TextInput
                    style={styles.textInputField}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="First name"
                    placeholderTextColor={colors.textMuted}
                    accessibilityLabel="First Name"
                  />
                </View>
                {firstNameError ? (
                  <View style={styles.errorRow}>
                    <Feather name="alert-circle" size={12} color={colors.error} style={{ marginRight: 3 }} />
                    <Text style={styles.fieldErrorText}>{firstNameError}</Text>
                  </View>
                ) : null}
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <View style={[styles.pillInputBox, !!lastNameError && styles.pillInputBoxError]}>
                  <TextInput
                    style={styles.textInputField}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Last name"
                    placeholderTextColor={colors.textMuted}
                    accessibilityLabel="Last Name"
                  />
                </View>
                {lastNameError ? (
                  <View style={styles.errorRow}>
                    <Feather name="alert-circle" size={12} color={colors.error} style={{ marginRight: 3 }} />
                    <Text style={styles.fieldErrorText}>{lastNameError}</Text>
                  </View>
                ) : null}
              </View>
            </View>

            {/* Username Input Pill */}
            <View style={styles.inputGroup}>
              <View style={[styles.pillInputBox, !!usernameError && styles.pillInputBoxError]}>
                <Feather name="user" size={18} color={colors.textMuted} style={styles.inputLeftIcon} />
                <TextInput
                  style={styles.textInputField}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="Username"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="Username"
                />
              </View>
              {usernameError ? (
                <View style={styles.errorRow}>
                  <Feather name="alert-circle" size={12} color={colors.error} style={{ marginRight: 3 }} />
                  <Text style={styles.fieldErrorText}>{usernameError}</Text>
                </View>
              ) : null}
            </View>

            {/* Email Input Pill */}
            <View style={styles.inputGroup}>
              <View style={[styles.pillInputBox, !!emailError && styles.pillInputBoxError]}>
                <Feather name="mail" size={18} color={colors.textMuted} style={styles.inputLeftIcon} />
                <TextInput
                  style={styles.textInputField}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Email address"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  accessibilityLabel="Email Address"
                />
              </View>
              {emailError ? (
                <View style={styles.errorRow}>
                  <Feather name="alert-circle" size={12} color={colors.error} style={{ marginRight: 3 }} />
                  <Text style={styles.fieldErrorText}>{emailError}</Text>
                </View>
              ) : null}
            </View>

            {/* Password Input Pill */}
            <View style={styles.inputGroup}>
              <View style={[styles.pillInputBox, !!passwordError && styles.pillInputBoxError]}>
                <Feather name="lock" size={18} color={colors.textMuted} style={styles.inputLeftIcon} />
                <TextInput
                  style={styles.textInputField}
                  value={password}
                  onChangeText={setPassword}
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
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Feather
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={18}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
              {passwordError ? (
                <View style={styles.errorRow}>
                  <Feather name="alert-circle" size={12} color={colors.error} style={{ marginRight: 3 }} />
                  <Text style={styles.fieldErrorText}>{passwordError}</Text>
                </View>
              ) : null}
            </View>

            {/* Create Account Button */}
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleRegister}
              disabled={isLoading}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel="Create account"
            >
              {isLoading ? (
                <ActivityIndicator color={colors.textInverse} size="small" />
              ) : (
                <Text style={styles.createButtonText}>Create account</Text>
              )}
            </TouchableOpacity>

            {/* Back to Login Footer */}
            <View style={styles.loginFooterRow}>
              <Text style={styles.alreadyHaveText}>Already have an account? </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Login')}
                accessibilityRole="button"
                accessibilityLabel="Log in"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.logInLink}>Log in</Text>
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
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    minHeight: screenHeight,
  },
  heroBackground: {
    width: '100%',
    height: screenHeight * 0.38,
    justifyContent: 'flex-start',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  safeHeader: {
    paddingHorizontal: 20,
    paddingTop: spacing.md,
  },
  topNavigationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backCircleButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  brandContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderBox: {
    width: 42,
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -32,
    paddingHorizontal: 20,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  errorBannerText: {
    fontSize: 13,
    color: colors.error,
    fontWeight: '500',
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  pillInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 16,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  pillInputBoxError: {
    borderColor: colors.error,
    backgroundColor: '#FFF8F7',
  },
  inputLeftIcon: {
    marginRight: 10,
  },
  textInputField: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    minHeight: 48,
  },
  eyeToggle: {
    padding: 8,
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
    color: colors.error,
    fontWeight: '500',
  },
  createButton: {
    minHeight: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  createButtonText: {
    color: colors.textInverse,
    fontSize: 16,
    fontWeight: '700',
  },
  loginFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    paddingBottom: spacing.lg,
  },
  alreadyHaveText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  logInLink: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '700',
  },
});
