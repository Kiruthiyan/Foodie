import * as Haptics from 'expo-haptics';

/** Safe wrapper: unsupported platforms or errors never throw. */
const run = (fn: () => Promise<void>) => {
  try {
    fn().catch(() => undefined);
  } catch {
    // Haptics unavailable on this device/platform.
  }
};

export const haptics = {
  /** Light tap for intentional selections: tabs, categories, navigation, favourites. */
  light: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Success notification for important completed actions. */
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};
