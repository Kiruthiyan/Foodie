import React, { useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { authService } from './authService';
import { AuthScreenLayout } from './components/AuthScreenLayout';
import { AuthField, AuthFieldHandle } from './components/AuthField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { validateRegisterForm, ValidationErrors } from '../../utils/validation';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { layout } from '../../theme/spacing';
import { haptics } from '../../utils/haptics';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

export const SignUpScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const [values, setValues] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const lastNameRef = useRef<AuthFieldHandle>(null);
  const usernameRef = useRef<AuthFieldHandle>(null);
  const emailRef = useRef<AuthFieldHandle>(null);
  const passwordRef = useRef<AuthFieldHandle>(null);

  const setField = (field: keyof typeof values) => (text: string) => {
    setValues((prev) => ({ ...prev, [field]: text }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (apiError) setApiError(null);
  };

  const handleRegister = async () => {
    if (isLoading) return;
    const found = validateRegisterForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsLoading(true);
    setApiError(null);
    try {
      await authService.register(values);
      haptics.success();
      navigation.navigate('Login', { registered: true });
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthScreenLayout heroMinHeight={150}>
      <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
        Create your account
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Join Foodie to save recipes you love.
      </Text>

      <View
        style={[styles.note, { backgroundColor: colors.accentAmberBg, borderColor: colors.border }]}
      >
        <Feather name="info" size={14} color={colors.warning} style={styles.noteIcon} />
        <Text style={[styles.noteText, { color: colors.textPrimary }]}>
          Demo mode: registration is simulated and new accounts can&apos;t sign in afterwards.
        </Text>
      </View>

      {apiError ? (
        <View
          style={[styles.note, { backgroundColor: colors.errorLight, borderColor: colors.errorBorder }]}
          accessibilityRole="alert"
        >
          <Feather name="alert-circle" size={14} color={colors.error} style={styles.noteIcon} />
          <Text style={[styles.noteText, { color: colors.error }]}>{apiError}</Text>
        </View>
      ) : null}

      <View style={styles.nameRow}>
        <View style={styles.flex}>
          <AuthField
            label="First name"
            value={values.firstName}
            onChangeText={setField('firstName')}
            placeholder="First name"
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => lastNameRef.current?.focus()}
            blurOnSubmit={false}
            error={errors.firstName}
          />
        </View>
        <View style={styles.flex}>
          <AuthField
            ref={lastNameRef}
            label="Last name"
            value={values.lastName}
            onChangeText={setField('lastName')}
            placeholder="Last name"
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => usernameRef.current?.focus()}
            blurOnSubmit={false}
            error={errors.lastName}
          />
        </View>
      </View>
      <AuthField
        ref={usernameRef}
        label="Username"
        icon="user"
        value={values.username}
        onChangeText={setField('username')}
        placeholder="Choose a username"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
        blurOnSubmit={false}
        error={errors.username}
      />
      <AuthField
        ref={emailRef}
        label="Email address"
        icon="mail"
        value={values.email}
        onChangeText={setField('email')}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        blurOnSubmit={false}
        error={errors.email}
      />
      <AuthField
        ref={passwordRef}
        label="Password"
        icon="lock"
        secure
        value={values.password}
        onChangeText={setField('password')}
        placeholder="Create a password"
        autoCapitalize="none"
        returnKeyType="done"
        onSubmitEditing={handleRegister}
        error={errors.password}
      />

      <View style={styles.buttonWrap}>
        <PrimaryButton
          label="Create Account"
          loading={isLoading}
          loadingLabel="Creating account..."
          onPress={handleRegister}
        />
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Already have an account?
        </Text>
        <Pressable
          style={styles.footerLink}
          onPress={() => navigation.navigate('Login')}
          accessibilityRole="link"
          accessibilityLabel="Sign In"
        >
          <Text style={[styles.footerLinkText, { color: colors.primary }]}>Sign In</Text>
        </Pressable>
      </View>
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  title: { fontSize: 26, fontWeight: '700', letterSpacing: -0.4 },
  subtitle: { fontSize: 14, lineHeight: 20, marginTop: 4, marginBottom: 14 },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 14,
  },
  noteIcon: { marginRight: 8, marginTop: 2 },
  noteText: { flex: 1, fontSize: 12, lineHeight: 17, fontWeight: '500' },
  nameRow: { flexDirection: 'row', gap: 12 },
  buttonWrap: { marginTop: 4 },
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
