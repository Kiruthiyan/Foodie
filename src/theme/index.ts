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
  primary: '#C83220',
  primaryAccent: '#C83220',
  primaryDark: '#A52718',
  primarySoft: '#FDECE8',
  primaryLight: '#FDECE8',
  primaryBorder: '#F3D2CC',

  // Background & Surfaces (Warm Cream)
  background: '#FAF5EE',
  backgroundSecondary: '#F2ECE2',
  surface: '#FFFFFF',
  surfaceSubtle: '#FCFAF6',
  surfaceBorder: '#E8DFD3',

  // Text Scale (WCAG AA >= 4.5:1)
  textPrimary: '#1C1917',
  textSecondary: '#57534E',
  textMuted: '#78716C',
  textInverse: '#FFFFFF',
  textLink: '#C83220',

  // Accent & Semantic (Basil Green)
  accentGreen: '#2E7D32',
  accentGreenDark: '#1B5E20',
  accentGreenBg: '#E8F5E9',
  accentGreenLight: '#E8F5E9',
  accentGreenBorder: '#C8E6C9',

  accentAmber: '#B45309',
  accentAmberBg: '#FEF3C7',
  accentAmberLight: '#FEF3C7',

  danger: '#C62828',
  dangerLight: '#FFEBEE',
  dangerBorder: '#FFCDD2',
  error: '#C62828',
  errorLight: '#FFEBEE',
  errorBorder: '#FFCDD2',
  success: '#2E7D32',
  successLight: '#E8F5E9',

  // Borders
  border: '#E8DFD3',
  borderLight: '#F2ECE2',

  // Tab Navigation
  tabBarBackground: '#FFFFFF',
  tabBarBorder: '#E8DFD3',
  tabActive: '#C83220',
  tabInactive: '#57534E',
  overlay: 'rgba(20, 18, 16, 0.42)',
  skeleton: '#EAE2D6',
};

export const darkColors: ThemeColors = {
  // Primary (Tomato Red adapted for dark surfaces)
  primary: '#D33828',
  primaryAccent: '#F26B5B',
  primaryDark: '#B72B1C',
  primarySoft: '#3A1F1C',
  primaryLight: '#3A1F1C',
  primaryBorder: '#5C302B',

  // Background & Surfaces (Warm Dark Espresso, improved surface separation)
  background: '#12100E',
  backgroundSecondary: '#1C1916',
  surface: '#211E1B',
  surfaceSubtle: '#2A2622',
  surfaceBorder: '#3C3630',

  // Text Scale (WCAG AA >= 4.5:1)
  textPrimary: '#F5F1EB',
  textSecondary: '#C2BAB0',
  textMuted: '#9A9187',
  textInverse: '#FFFFFF',
  textLink: '#F26B5B',

  // Accent & Semantic (Basil Green adapted for dark surfaces)
  accentGreen: '#66BB6A',
  accentGreenDark: '#81C784',
  accentGreenBg: '#1B3320',
  accentGreenLight: '#1B3320',
  accentGreenBorder: '#2E5935',

  accentAmber: '#FBBF24',
  accentAmberBg: '#3A2E14',
  accentAmberLight: '#3A2E14',

  danger: '#EF5350',
  dangerLight: '#3B1B1B',
  dangerBorder: '#6E2C2C',
  error: '#F87171',
  errorLight: '#3B1B1B',
  errorBorder: '#6E2C2C',
  success: '#66BB6A',
  successLight: '#1B3320',

  // Borders
  border: '#38322C',
  borderLight: '#2B2622',

  // Tab Navigation
  tabBarBackground: '#1E1B18',
  tabBarBorder: '#38322C',
  tabActive: '#F26B5B',
  tabInactive: '#A8A096',
  overlay: 'rgba(10, 9, 8, 0.55)',
  skeleton: '#2E2A26',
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
