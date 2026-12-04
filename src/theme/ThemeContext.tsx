import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { Appearance } from 'react-native';
import { DefaultTheme, DarkTheme, Theme as NavigationTheme } from '@react-navigation/native';
import {
  lightColors,
  darkColors,
  ThemeColors,
  spacing,
  radius,
  shadow,
  createTypography,
} from './index';
import { ThemeMode, themeStorage } from './themeStorage';

interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  isThemeLoaded: boolean;
  colors: ThemeColors;
  typography: ReturnType<typeof createTypography>;
  spacing: typeof spacing;
  radius: typeof radius;
  shadow: typeof shadow;
  navigationTheme: NavigationTheme;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    themeStorage.loadTheme().then((savedMode) => {
      if (active) {
        setMode(savedMode);
        if (typeof Appearance.setColorScheme === 'function') {
          Appearance.setColorScheme(savedMode);
        }
        setIsThemeLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setThemeMode = useCallback(async (nextMode: ThemeMode) => {
    setMode(nextMode);
    if (typeof Appearance.setColorScheme === 'function') {
      Appearance.setColorScheme(nextMode);
    }
    await themeStorage.saveTheme(nextMode);
  }, []);

  const toggleTheme = useCallback(async () => {
    const nextMode: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    await setThemeMode(nextMode);
  }, [mode, setThemeMode]);

  const value = useMemo<ThemeContextValue>(() => {
    const isDark = mode === 'dark';
    const colors = isDark ? darkColors : lightColors;
    const typography = createTypography(colors);
    const baseNav = isDark ? DarkTheme : DefaultTheme;
    const navigationTheme: NavigationTheme = {
      ...baseNav,
      dark: isDark,
      colors: {
        ...baseNav.colors,
        primary: colors.primaryAccent,
        background: colors.background,
        card: colors.tabBarBackground,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.primary,
      },
    };

    return {
      mode,
      isDark,
      isThemeLoaded,
      colors,
      typography,
      spacing,
      radius,
      shadow,
      navigationTheme,
      setThemeMode,
      toggleTheme,
    };
  }, [mode, isThemeLoaded, setThemeMode, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
