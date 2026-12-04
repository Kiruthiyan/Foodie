export const colors = {
  // Primary (Tomato Red)
  primary: '#E5412D',
  primaryDark: '#C23420',
  primarySoft: '#FDECE8', // tint bg, chips, icon bg
  primaryLight: '#FDECE8',
  primaryBorder: '#EDE6DC',

  // Background & Surfaces
  background: '#FAF5EE', // warm cream
  backgroundSecondary: '#F5EFE6',
  surface: '#FFFFFF', // cards, inputs
  surfaceSubtle: '#FCFAF6',
  surfaceBorder: '#EDE6DC',

  // Text Scale
  textPrimary: '#1C1917',
  textSecondary: '#78716C',
  textMuted: '#A8A29E',
  textInverse: '#FFFFFF',
  textLink: '#E5412D',

  // Accent & Semantic
  accentGreen: '#2E7D32',
  accentGreenDark: '#2E7D32',
  accentGreenBg: '#E8F5E9',
  accentGreenLight: '#E8F5E9',
  accentGreenBorder: '#C8E6C9',

  accentAmber: '#D97706',
  accentAmberBg: '#FEF3C7',
  accentAmberLight: '#FEF3C7',

  danger: '#D32F2F',
  dangerLight: '#FFEBEE',
  dangerBorder: '#FFCDD2',
  error: '#D32F2F',
  errorLight: '#FFEBEE',
  errorBorder: '#FFCDD2',
  success: '#2E7D32',
  successLight: '#E8F5E9',

  // Borders
  border: '#EDE6DC',
  borderLight: '#F5EFE6',

  // Tab Navigation
  tabBarBackground: '#FFFFFF',
  tabBarBorder: '#EDE6DC',
  tabActive: '#E5412D',
  tabInactive: '#78716C',
};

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
  card: 20,
  pill: 999,
  sheet: 28,
};

export const shadow = {
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  tabBar: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const typography = {
  h1: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 34,
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 26,
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600' as const,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  bodyBold: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    color: colors.textSecondary,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
  },
  captionBold: {
    fontSize: 12,
    fontWeight: '700' as const,
    lineHeight: 16,
    color: colors.textSecondary,
    letterSpacing: 0.8,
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
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
};

export const theme = {
  colors,
  spacing,
  radius,
  shadow,
  typography,
};

export default theme;
