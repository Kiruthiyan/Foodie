export interface ThemeColors {
  primary: string;
  primaryAccent: string;
  primaryDark: string;
  primarySoft: string;
  primaryLight: string;
  primaryBorder: string;

  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceSubtle: string;
  surfaceBorder: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  textLink: string;

  accentGreen: string;
  accentGreenDark: string;
  accentGreenBg: string;
  accentGreenLight: string;
  accentGreenBorder: string;

  accentAmber: string;
  accentAmberBg: string;
  accentAmberLight: string;

  danger: string;
  dangerLight: string;
  dangerBorder: string;
  error: string;
  errorLight: string;
  errorBorder: string;
  success: string;
  successLight: string;

  border: string;
  borderLight: string;

  tabBarBackground: string;
  tabBarBorder: string;
  tabActive: string;
  tabInactive: string;
  overlay: string;
  skeleton: string;
}

export const lightColors: ThemeColors = {
  // Primary (Tomato Red - WCAG AA >= 4.5:1 with white text)
  primary: '#C62828',
  primaryAccent: '#C62828',
  primaryDark: '#9E1F1F',
  primarySoft: '#FCE8E6',
  primaryLight: '#FCE8E6',
  primaryBorder: '#E0D8CE',

  // Background & Surfaces (Warm Cream)
  background: '#FFF9F2',
  backgroundSecondary: '#F5EFE6',
  surface: '#FFFFFF',
  surfaceSubtle: '#FFFDF9',
  surfaceBorder: '#E0D8CE',

  // Text Scale (WCAG AA >= 4.5:1)
  textPrimary: '#211E1B',
  textSecondary: '#625C56',
  textMuted: '#625C56',
  textInverse: '#FFFFFF',
  textLink: '#C62828',

  // Accent & Semantic (Basil Green)
  accentGreen: '#387044',
  accentGreenDark: '#387044',
  accentGreenBg: '#E8F0E6',
  accentGreenLight: '#E8F0E6',
  accentGreenBorder: '#C7DEC2',

  accentAmber: '#92600E',
  accentAmberBg: '#FEF3C7',
  accentAmberLight: '#FEF3C7',

  danger: '#B91C1C',
  dangerLight: '#FEE2E2',
  dangerBorder: '#FECACA',
  error: '#B91C1C',
  errorLight: '#FEE2E2',
  errorBorder: '#FECACA',
  success: '#287D3C',
  successLight: '#E8F0E6',

  // Borders
  border: '#E0D8CE',
  borderLight: '#F0EAE1',

  // Tab Navigation
  tabBarBackground: '#FFFFFF',
  tabBarBorder: '#E0D8CE',
  tabActive: '#C62828',
  tabInactive: '#625C56',
  overlay: 'rgba(24, 22, 20, 0.42)',
  skeleton: '#EAE2D6',
};

export const darkColors: ThemeColors = {
  // Primary (Soft Tomato Red with #181614 foreground)
  primary: '#FF8075',
  primaryAccent: '#FF8075',
  primaryDark: '#E5675D',
  primarySoft: '#482724',
  primaryLight: '#482724',
  primaryBorder: '#6B3B36',

  // Background & Surfaces
  background: '#181614',
  backgroundSecondary: '#201D1A',
  surface: '#262320',
  surfaceSubtle: '#2F2B28',
  surfaceBorder: '#45403B',

  // Text Scale (WCAG AA >= 4.5:1)
  textPrimary: '#FAF5EF',
  textSecondary: '#C1B9B0',
  textMuted: '#C1B9B0',
  textInverse: '#181614',
  textLink: '#FF8075',

  // Accent & Semantic (Basil Green)
  accentGreen: '#8BCB91',
  accentGreenDark: '#8BCB91',
  accentGreenBg: '#24382B',
  accentGreenLight: '#24382B',
  accentGreenBorder: '#355440',

  accentAmber: '#F5C76B',
  accentAmberBg: '#3A2E14',
  accentAmberLight: '#3A2E14',

  danger: '#FCA5A5',
  dangerLight: '#482724',
  dangerBorder: '#7F3939',
  error: '#FCA5A5',
  errorLight: '#482724',
  errorBorder: '#7F3939',
  success: '#86D99A',
  successLight: '#24382B',

  // Borders
  border: '#45403B',
  borderLight: '#332F2B',

  // Tab Navigation
  tabBarBackground: '#262320',
  tabBarBorder: '#45403B',
  tabActive: '#FF8075',
  tabInactive: '#C1B9B0',
  overlay: 'rgba(12, 10, 9, 0.55)',
  skeleton: '#332F2B',
};

export const colors = lightColors;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

export const radius = {
  sm: 8,
  md: 12,
  input: 14,
  button: 14,
  card: 16,
  pill: 999,
  sheet: 28,
};

export const shadow = {
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  tabBar: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const createTypography = (palette: ThemeColors) => ({
  h1: {
    fontSize: 26,
    fontWeight: '700' as const,
    lineHeight: 32,
    color: palette.textPrimary,
    letterSpacing: -0.4,
  },
  h2: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 26,
    color: palette.textPrimary,
    letterSpacing: -0.2,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600' as const,
    lineHeight: 22,
    color: palette.textPrimary,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: palette.textPrimary,
  },
  bodyBold: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 22,
    color: palette.textPrimary,
  },
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    color: palette.textPrimary,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    color: palette.textSecondary,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
  },
  captionBold: {
    fontSize: 12,
    fontWeight: '700' as const,
    lineHeight: 16,
    color: palette.textSecondary,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
  },
  button: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  tag: {
    fontSize: 11,
    fontWeight: '700' as const,
    lineHeight: 14,
    letterSpacing: 0.4,
    textTransform: 'uppercase' as const,
  },
});

export const typography = createTypography(lightColors);

export const theme = {
  colors: lightColors,
  spacing,
  radius,
  shadow,
  typography,
};

export default theme;
