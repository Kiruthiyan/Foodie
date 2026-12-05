import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useReducedMotion } from '../utils/useReducedMotion';
import { layout } from '../theme/spacing';

export interface SnackbarOptions {
  message: string;
  icon?: keyof typeof Feather.glyphMap;
  actionLabel?: string;
  onAction?: () => void;
  /** Auto-dismiss delay in ms. Defaults to 3000 (4000 when an action is present). */
  duration?: number;
}

interface SnackbarContextValue {
  show: (options: SnackbarOptions) => void;
  hide: () => void;
  /** Height of a visible bottom tab bar (0 when none). Set by the tab navigator. */
  setBottomInset: (height: number) => void;
}

const SnackbarContext = createContext<SnackbarContextValue | undefined>(undefined);

export const SnackbarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [current, setCurrent] = useState<(SnackbarOptions & { key: number }) | null>(null);
  const progress = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keyRef = useRef(0);
  const [tabBarHeight, setTabBarHeight] = useState(0);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const hide = useCallback(() => {
    clearTimer();
    Animated.timing(progress, {
      toValue: 0,
      duration: reduceMotion ? 0 : 180,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setCurrent(null);
    });
  }, [progress, reduceMotion]);

  const show = useCallback(
    (options: SnackbarOptions) => {
      clearTimer();
      keyRef.current += 1;
      // Replacing the current snackbar drops any stale Undo action.
      setCurrent({ ...options, key: keyRef.current });
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: reduceMotion ? 0 : 220,
        useNativeDriver: true,
      }).start();
      const duration = options.duration ?? (options.actionLabel ? 4000 : 3000);
      timerRef.current = setTimeout(hide, duration);
    },
    [hide, progress, reduceMotion]
  );

  useEffect(() => clearTimer, []);

  const value = useMemo(
    () => ({ show, hide, setBottomInset: setTabBarHeight }),
    [show, hide]
  );
  // Tab screens: sit above the tab bar (its height already includes the safe area).
  // Screens without a tab bar (Recipe Details): sit above the bottom safe area.
  const bottom = tabBarHeight > 0 ? tabBarHeight + 12 : insets.bottom + 16;

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      {current ? (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.wrapper,
            {
              bottom,
              opacity: progress,
              transform: [
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View
            style={[styles.bar, { backgroundColor: colors.snackbarBackground }]}
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
          >
            {current.icon ? (
              <Feather
                name={current.icon}
                size={18}
                color={colors.snackbarText}
                style={styles.icon}
              />
            ) : null}
            <Text style={[styles.message, { color: colors.snackbarText }]} numberOfLines={2}>
              {current.message}
            </Text>
            {current.actionLabel ? (
              <Pressable
                style={styles.action}
                onPress={() => {
                  current.onAction?.();
                  hide();
                }}
                accessibilityRole="button"
                accessibilityLabel={current.actionLabel}
              >
                <Text style={[styles.actionText, { color: colors.snackbarAction }]}>
                  {current.actionLabel}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      ) : null}
    </SnackbarContext.Provider>
  );
};

export function useSnackbar(): SnackbarContextValue {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('useSnackbar must be used within a SnackbarProvider');
  return ctx;
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    maxWidth: 480,
    width: '100%',
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: 12,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  icon: {
    marginRight: 10,
  },
  message: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    paddingVertical: 10,
  },
  action: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
