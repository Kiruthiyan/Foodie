import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { HomeScreen } from '../features/recipes/HomeScreen';
import { SearchScreen } from '../features/search/SearchScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { MainTabParamList } from './types';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { radius, shadow } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

const getTabIcon = (routeName: string): keyof typeof Feather.glyphMap => {
  switch (routeName) {
    case 'HomeTab':
      return 'home';
    case 'SearchTab':
      return 'search';
    case 'FavouritesTab':
      return 'heart';
    case 'ProfileTab':
      return 'user';
    default:
      return 'circle';
  }
};

const getTabLabel = (routeName: string): string => {
  switch (routeName) {
    case 'HomeTab':
      return 'Home';
    case 'SearchTab':
      return 'Search';
    case 'FavouritesTab':
      return 'Saved';
    case 'ProfileTab':
      return 'Profile';
    default:
      return '';
  }
};

const FloatingTabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  return (
    <View style={styles.floatingBarContainer}>
      <View style={styles.floatingBar}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const iconName = getTabIcon(route.name);
          const label = getTabLabel(route.name);

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={`${label} tab`}
              onPress={onPress}
              onLongPress={onLongPress}
              activeOpacity={0.75}
              style={styles.tabButton}
            >
              {isFocused ? (
                <View style={styles.activePill}>
                  <Feather name={iconName} size={18} color={colors.primary} />
                  <Text style={styles.activePillText}>{label}</Text>
                </View>
              ) : (
                <View style={styles.inactiveTab}>
                  <Feather name={iconName} size={20} color={colors.textSecondary} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: Platform.OS === 'android',
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchScreen}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  floatingBarContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 20,
    right: 20,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  floatingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: 64,
    backgroundColor: colors.surface,
    borderRadius: radius.sheet || 24,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.tabBar,
  },
  tabButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  activePillText: {
    ...typography.captionBold,
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  inactiveTab: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
