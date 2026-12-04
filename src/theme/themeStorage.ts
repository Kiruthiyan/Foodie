import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'foodie_theme_mode';

export const themeStorage = {
  async loadTheme(): Promise<ThemeMode> {
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
      return 'light';
    } catch (error) {
      console.warn('ThemeStorage: Failed to load theme', error);
      return 'light';
    }
  },

  async saveTheme(mode: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      console.warn('ThemeStorage: Failed to save theme', error);
    }
  },
};
