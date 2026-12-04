import AsyncStorage from '@react-native-async-storage/async-storage';
import { themeStorage } from '../src/theme/themeStorage';
import { lightColors, darkColors } from '../src/theme';

describe('Theme Persistence & Palettes', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('defaults to light mode when no preference is stored', async () => {
    const mode = await themeStorage.loadTheme();
    expect(mode).toBe('light');
  });

  it('persists and restores dark mode across restarts', async () => {
    await themeStorage.saveTheme('dark');
    const restored = await themeStorage.loadTheme();
    expect(restored).toBe('dark');
  });

  it('persists and restores light mode after switching back', async () => {
    await themeStorage.saveTheme('dark');
    await themeStorage.saveTheme('light');
    const restored = await themeStorage.loadTheme();
    expect(restored).toBe('light');
  });

  it('falls back to light mode if stored value is invalid', async () => {
    await AsyncStorage.setItem('foodie_theme_mode', 'sepia');
    const restored = await themeStorage.loadTheme();
    expect(restored).toBe('light');
  });

  it('defines distinct light and dark surfaces while keeping brand tokens', () => {
    expect(lightColors.background).not.toBe(darkColors.background);
    expect(lightColors.surface).not.toBe(darkColors.surface);
    expect(darkColors.background).not.toBe('#000000');
    expect(lightColors.primary).toBeTruthy();
    expect(darkColors.primary).toBeTruthy();
    expect(lightColors.accentGreen).toBeTruthy();
    expect(darkColors.accentGreen).toBeTruthy();
  });
});
