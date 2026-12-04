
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
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginUser, clearAuthError } from './authSlice';
import { FoodieLogo } from '../../components/FoodieHeader';
import { validateUsername, validatePassword } from '../../utils/validation';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const { height: screenHeight } = Dimensions.get('window');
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

  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState({ username: false, password: false });
  const [submitted, setSubmitted] = useState(false);

  const usernameError = (touched.username || submitted) ? validateUsername(username) : undefined;
  const passwordError = (touched.password || submitted) ? validatePassword(password) : undefined;

  const handleLogin = async () => {
    setSubmitted(true);
    const uErr = validateUsername(username);
    const pErr = validatePassword(password);
    if (uErr || pErr) {
      return;
    }
    dispatch(clearAuthError());
    await dispatch(loginUser({ username, password }));
  };

  const handleFillDemo = () => {
    setUsername('emilys');
    setPassword('emilyspass');
    dispatch(clearAuthError());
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
          {/* Top Hero Banner with Caprese / Tomato Salad */}
          <ImageBackground
            source={heroFoodImage}
            style={styles.heroBackground}
            resizeMode="cover"
          >
            <View style={styles.heroOverlay}>
              <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeHeader}>
                <View style={styles.brandContainer}>
                  <FoodieLogo size="large" showTagline={true} />
                </View>
              </SafeAreaView>
            </View>
          </ImageBackground>

          {/* Bottom Warm Cream Sheet Matching User Mockup */}
          <View style={styles.bottomSheet}>
            <Text style={styles.welcomeTitle}>Welcome back</Text>

            {/* Global Error Banner if API error occurs */}
            {error && (
              <View style={styles.errorBanner}>
                <Feather name="alert-circle" size={16} color={colors.error} style={{ marginRight: 8 }} />
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            )}

            {/* Username Input Pill */}
            <View style={styles.inputContainer}>
              <View style={[styles.pillInputBox, !!usernameError && styles.pillInputBoxError]}>
                <Feather name="user" size={18} color={colors.textMuted} style={styles.inputLeftIcon} />
                <TextInput
                  style={styles.textInputField}
                  value={username}
                  onChangeText={(text) => {
                    setUsername(text);
                    if (error) dispatch(clearAuthError());
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, username: true }))}
                  placeholder="Username"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="Username"
                />
              </View>
              {usernameError ? (
                <View style={styles.errorRow}>
                  <Feather name="alert-circle" size={13} color={colors.error} style={{ marginRight: 4 }} />
                  <Text style={styles.fieldErrorText}>{usernameError}</Text>
                </View>
              ) : null}
            </View>

            {/* Password Input Pill */}
            <View style={styles.inputContainer}>
              <View style={[styles.pillInputBox, !!passwordError && styles.pillInputBoxError]}>
                <Feather name="lock" size={18} color={colors.textMuted} style={styles.inputLeftIcon} />
                <TextInput
                  style={styles.textInputField}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (error) dispatch(clearAuthError());
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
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
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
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
                  <Feather name="alert-circle" size={13} color={colors.error} style={{ marginRight: 4 }} />
                  <Text style={styles.fieldErrorText}>{passwordError}</Text>
                </View>
              ) : null}
            </View>

            {/* Log in Button Pill */}
            <TouchableOpacity
              style={styles.logInButton}
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel="Log in"
            >
              {isLoading ? (
                <ActivityIndicator color={colors.textInverse} size="small" />
              ) : (
                <Text style={styles.logInButtonText}>Log in</Text>
              )}
            </TouchableOpacity>

            {/* Demo Account Indicator Button */}
            <TouchableOpacity
              style={styles.demoOutlineButton}
              onPress={handleFillDemo}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Tap to use demo credentials emilys / emilyspass"
            >
              <Feather name="user-check" size={15} color={colors.primary} style={{ marginRight: 6 }} />
              <Text style={styles.demoOutlineText}>
                Demo: <Text style={styles.demoOutlineBold}>emilys / emilyspass</Text>
              </Text>
            </TouchableOpacity>

            {/* Register Footer */}
            <View style={styles.registerFooterRow}>
              <Text style={styles.newHereText}>New here? </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Register')}
                accessibilityRole="button"
                accessibilityLabel="Create an account"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.createAccountLink}>Create an account</Text>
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
    height: screenHeight * 0.42,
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
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  brandContainer: {
    paddingVertical: spacing.sm,
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -32,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxxl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: spacing.xl,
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
  inputContainer: {
    marginBottom: spacing.lg,
  },
  pillInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    borderRadius: 16,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  pillInputBoxError: {
    borderColor: colors.error,
    backgroundColor: colors.errorLight,
  },
  inputLeftIcon: {
    marginRight: spacing.md,
  },
  textInputField: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: '500',
    minHeight: 48,
    paddingVertical: spacing.sm,
  },
  eyeToggle: {
    width: 38,
    height: 38,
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
    color: colors.error,
    fontWeight: '500',
  },
  logInButton: {
    minHeight: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  logInButtonText: {
    color: colors.textInverse,
    fontSize: 16,
    fontWeight: '700',
  },
  demoOutlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 14,
    height: 44,
    marginBottom: spacing.lg,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  demoOutlineText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  demoOutlineBold: {
    fontWeight: '700',
    color: colors.primary,
  },
  registerFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  newHereText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  createAccountLink: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '700',
  },
});
