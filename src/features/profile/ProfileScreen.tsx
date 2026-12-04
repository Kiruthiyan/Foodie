import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logoutUser } from '../auth/authSlice';
import { clearFavouritesState } from '../favourites/favouritesSlice';
import { FoodieHeader } from '../../components/FoodieHeader';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, layout } from '../../theme/spacing';

export const ProfileScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const favourites = useAppSelector((state) => state.favourites.items);
  const { colors, isDark, toggleTheme } = useTheme();
  const [avatarError, setAvatarError] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of Foodie? Your saved recipes will remain on your account.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            dispatch(clearFavouritesState());
            await dispatch(logoutUser());
          },
        },
      ]
    );
  };

  const initial = user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'U';

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <FoodieHeader title="Profile" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Compact User Profile Card */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.surfaceBorder,
            },
          ]}
        >
          <View style={styles.avatarContainer}>
            {user?.image && !avatarError ? (
              <Image
                source={{ uri: user.image }}
                style={[styles.avatarImage, { borderColor: colors.primaryBorder }]}
                onError={() => setAvatarError(true)}
              />
            ) : (
              <View
                style={[
                  styles.avatarFallback,
                  {
                    backgroundColor: colors.primaryLight,
                    borderColor: colors.primaryBorder,
                  },
                ]}
              >
                <Text style={[styles.avatarInitial, { color: colors.primaryAccent }]}>
                  {initial}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={[styles.userName, { color: colors.textPrimary }]} numberOfLines={1}>
              {user ? `${user.firstName} ${user.lastName}` : 'Foodie Member'}
            </Text>
            {user?.username ? (
              <Text style={[styles.userUsername, { color: colors.primaryAccent }]} numberOfLines={1}>
                @{user.username}
              </Text>
            ) : null}
            {user?.email ? (
              <Text style={[styles.userEmail, { color: colors.textSecondary }]} numberOfLines={1}>
                {user.email}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Saved Recipes Summary */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.surfaceBorder,
            },
          ]}
        >
          <View style={[styles.itemIconBox, { backgroundColor: colors.primarySoft }]}>
            <Feather name="heart" size={18} color={colors.primaryAccent} />
          </View>
          <View style={styles.itemContent}>
            <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>Saved Recipes</Text>
            <Text style={[styles.itemDescription, { color: colors.textSecondary }]}>
              Saved on this device
            </Text>
          </View>
          <Text style={[styles.savedCountBadge, { color: colors.primaryAccent }]}>
            {favourites.length}
          </Text>
        </View>

        {/* Dark Mode Setting */}
        <View
          style={[
            styles.groupCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.surfaceBorder,
            },
          ]}
        >
          <View style={styles.groupItem}>
            <View style={[styles.itemIconBox, { backgroundColor: colors.backgroundSecondary }]}>
              <Feather
                name={isDark ? 'moon' : 'sun'}
                size={18}
                color={colors.primaryAccent}
              />
            </View>
            <View style={styles.itemContent}>
              <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>Dark Mode</Text>
              <Text style={[styles.itemDescription, { color: colors.textSecondary }]}>
                {isDark ? 'Dark mode enabled' : 'Light mode enabled'}
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.textInverse}
              accessibilityRole="switch"
              accessibilityLabel="Toggle dark mode"
              accessibilityState={{ checked: isDark }}
            />
          </View>
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          style={[
            styles.signOutButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primaryBorder,
            },
          ]}
          onPress={handleLogout}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Sign out of Foodie"
        >
          <Feather
            name="log-out"
            size={18}
            color={colors.primaryAccent}
            style={{ marginRight: 8 }}
          />
          <Text style={[styles.signOutButtonText, { color: colors.primaryAccent }]}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={[styles.versionLabel, { color: colors.textMuted }]}>Foodie v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: spacing.xs,
    paddingBottom: 32,
    gap: spacing.lg,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: spacing.md,
  },
  avatarContainer: {
    marginRight: spacing.md,
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
  },
  avatarFallback: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 24,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  userUsername: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  userEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  savedCountBadge: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: spacing.sm,
  },
  sectionGroup: {
    gap: spacing.xs,
  },
  groupHeading: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginLeft: 4,
  },
  groupCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 56,
  },
  itemIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: layout.minTouchTarget,
    borderRadius: 24,
    borderWidth: 1.5,
  },
  signOutButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  versionLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
});
