import React from 'react';
import {
  View,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FoodieLogo } from '../../../components/FoodieHeader';
import { useTheme } from '../../../theme/ThemeContext';

// Photo: "Spaghetti with a minimalist heirloom tomato and basil sauce" by naotakem,
// CC BY 2.0, via Wikimedia Commons. See README for attribution.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const heroImage = require('../../../../assets/hero_pasta.jpg');

interface AuthScreenLayoutProps {
  children: React.ReactNode;
  /** Minimum hero height; the hero grows to absorb spare space on tall screens. */
  heroMinHeight?: number;
}

/**
 * Shared layout: photo hero (flexes to fill spare height) + form sheet.
 * Uses flex growth instead of screen-height maths so it fits small and large phones.
 */
export const AuthScreenLayout: React.FC<AuthScreenLayoutProps> = ({
  children,
  heroMinHeight = 190,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <ImageBackground
            source={heroImage}
            style={[styles.hero, { minHeight: heroMinHeight + insets.top }]}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          >
            <LinearGradient
              colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.30)', 'rgba(0,0,0,0.72)']}
              locations={[0, 0.45, 1]}
              style={[styles.heroOverlay, { paddingTop: insets.top + 16 }]}
            >
              <FoodieLogo size="large" showTagline onDarkBackground />
            </LinearGradient>
          </ImageBackground>

          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.background,
                paddingBottom: Math.max(insets.bottom, 16) + 12,
              },
            ]}
          >
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
  },
  hero: {
    flexGrow: 1,
    width: '100%',
  },
  heroOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  sheet: {
    marginTop: -24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
});
