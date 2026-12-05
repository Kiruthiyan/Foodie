import React, { useEffect, useRef } from 'react';
import { Platform, View, StyleSheet, Animated } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { HomeScreen } from '../features/recipes/HomeScreen';
import { SearchScreen } from '../features/search/SearchScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { MainTabParamList } from './types';
import { useTheme } from '../theme/ThemeContext';
import { useSnackbar } from '../components/Snackbar';
import { haptics } from '../utils/haptics';

const Tab = createBottomTabNavigator<MainTabParamList>();

const getTabIcon = (routeName: keyof MainTabParamList): keyof typeof Feather.glyphMap => {
  switch (routeName) {
    case 'HomeTab':
      return 'home';
    case 'SearchTab':
      return 'search';
    case 'FavouritesTab':
      return 'heart';
    case 'ProfileTab':
      return 'user';
  }
};

const TabIcon: React.FC<{
  name: keyof typeof Feather.glyphMap;
  color: string;
  focused: boolean;
  indicatorColor: string;
}> = ({ name, color, focused, indicatorColor }) => {
  const scaleAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(scaleAnim, {
      toValue: focused ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [focused, scaleAnim]);

  return (
    <View style={styles.iconContainer}>
      <Animated.View
        style={[
          styles.activeIndicator,
          {
            backgroundColor: indicatorColor,
            opacity: scaleAnim,
            transform: [{ scaleX: scaleAnim }],
          },
        ]}
      />
      <Feather name={name} size={focused ? 20 : 19} color={color} />
    </View>
  );
};

export const MainTabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const bottomPadding = Math.max(insets.bottom, 8);
  const tabBarHeight = 54 + bottomPadding;
  const { setBottomInset } = useSnackbar();
  const isFocused = useIsFocused(); // false while Recipe Details is pushed on top

  useEffect(() => {
    setBottomInset(isFocused ? tabBarHeight : 0);
    return () => setBottomInset(0);
  }, [isFocused, tabBarHeight, setBottomInset]);

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenListeners={({ navigation }) => ({
        // Haptic only for an intentional press on an inactive tab.
        tabPress: () => {
          if (!navigation.isFocused()) haptics.light();
        },
      })}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: Platform.OS === 'android',
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBarBackground,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: tabBarHeight,
          paddingBottom: bottomPadding,
          paddingTop: 4,
        },
        tabBarItemStyle: {
          minHeight: 48,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarIcon: ({ color, focused }) => (
          <TabIcon
            name={getTabIcon(route.name)}
            color={color}
            focused={focused}
            indicatorColor={colors.tabActive}
          />
        ),
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home tab',
        }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchScreen}
        options={{
          title: 'Search',
          tabBarAccessibilityLabel: 'Search tab',
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          title: 'Favourites',
          tabBarAccessibilityLabel: 'Favourites tab',
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarAccessibilityLabel: 'Profile tab',
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 2,
  },
  activeIndicator: {
    width: 20,
    height: 2.5,
    borderRadius: 2,
    marginBottom: 3,
  },
});
