export interface ThemeColors {
  primary: string;
  primaryAccent: string;
  primaryDark: string;
  primarySoft: string;
  primaryLight: string;
  primaryBorder: string;
  onPrimary: string;

  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceElevated: string;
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
  warning: string;

  danger: string;
  dangerLight: string;
  dangerBorder: string;
  error: string;
  errorLight: string;
  errorBorder: string;
  success: string;
  successLight: string;
  selected: string;
  disabled: string;
  disabledText: string;

  border: string;
  borderLight: string;

  tabBarBackground: string;
  tabBarBorder: string;
  tabActive: string;
  tabInactive: string;
  overlay: string;
  skeleton: string;
  snackbarBackground: string;
  snackbarText: string;
  snackbarAction: string;
}

export const lightColors: ThemeColors = {
  // Primary: Tomato Red (4.98:1 with white text)
  primary: '#D32F2F',
  primaryAccent: '#D32F2F',
  primaryDark: '#B71C1C',
  primarySoft: '#FCE8E6',
  primaryLight: '#FCE8E6',
  primaryBorder: '#F0C4C0',
  onPrimary: '#FFFFFF',

  background: '#FFF9F2',
  backgroundSecondary: '#F5EFE6',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSubtle: '#FFFDF9',
  surfaceBorder: '#E5DED6',

  textPrimary: '#1C1C1C',
  textSecondary: '#666666',
  textMuted: '#666666',
  textInverse: '#FFFFFF',
  textLink: '#D32F2F',

  // Secondary: Basil Green
  accentGreen: '#387044',
  accentGreenDark: '#2E5C38',
  accentGreenBg: '#E8F0E6',
  accentGreenLight: '#E8F0E6',
  accentGreenBorder: '#C7DEC2',

  accentAmber: '#8A5A00',
  accentAmberBg: '#FEF3C7',
  accentAmberLight: '#FEF3C7',
  warning: '#8A5A00',

  danger: '#B91C1C',
  dangerLight: '#FEE2E2',
  dangerBorder: '#FECACA',
  error: '#B91C1C',
  errorLight: '#FEE2E2',
  errorBorder: '#FECACA',
  success: '#2E7D32',
  successLight: '#E8F0E6',

  selected: '#D32F2F',
  disabled: '#E5DED6',
  disabledText: '#8A8580',

  border: '#E5DED6',
  borderLight: '#F0EAE1',

  tabBarBackground: '#FFFFFF',
  tabBarBorder: '#E5DED6',
  tabActive: '#D32F2F',
  tabInactive: '#666666',
  overlay: 'rgba(20, 20, 20, 0.40)',
  skeleton: '#EAE2D6',
  snackbarBackground: '#1C1C1C',
  snackbarText: '#F5F5F5',
  snackbarAction: '#FF8A80',
};

export const darkColors: ThemeColors = {
  // Primary: bright tomato on neutral charcoal (5.9:1 against #121212)
  primary: '#FF5252',
  primaryAccent: '#FF5252',
  primaryDark: '#E04444',
  primarySoft: '#3A1E1E',
  primaryLight: '#3A1E1E',
  primaryBorder: '#5C2A2A',
  onPrimary: '#121212',

  background: '#121212',
  backgroundSecondary: '#1A1A1A',
  surface: '#1E1E1E',
  surfaceElevated: '#252525',
  surfaceSubtle: '#252525',
  surfaceBorder: '#333333',

  textPrimary: '#F5F5F5',
  textSecondary: '#B3B3B3',
  textMuted: '#B3B3B3',
  textInverse: '#121212',
  textLink: '#FF5252',

  accentGreen: '#81C784',
  accentGreenDark: '#81C784',
  accentGreenBg: '#1F2E21',
  accentGreenLight: '#1F2E21',
  accentGreenBorder: '#2F4A33',

  accentAmber: '#FFCA6B',
  accentAmberBg: '#33290F',
  accentAmberLight: '#33290F',
  warning: '#FFCA6B',

  danger: '#FF8A80',
  dangerLight: '#3A1E1E',
  dangerBorder: '#5C2A2A',
  error: '#FF8A80',
  errorLight: '#3A1E1E',
  errorBorder: '#5C2A2A',
  success: '#81C784',
  successLight: '#1F2E21',

  selected: '#FF5252',
  disabled: '#2A2A2A',
  disabledText: '#8C8C8C',

  border: '#333333',
  borderLight: '#2A2A2A',

  tabBarBackground: '#1E1E1E',
  tabBarBorder: '#333333',
  tabActive: '#FF5252',
  tabInactive: '#B3B3B3',
  overlay: 'rgba(0, 0, 0, 0.55)',
  skeleton: '#2A2A2A',
  snackbarBackground: '#2E2E2E',
  snackbarText: '#F5F5F5',
  snackbarAction: '#FF8A80',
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
