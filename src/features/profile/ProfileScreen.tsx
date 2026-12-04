import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logoutUser } from '../auth/authSlice';
import { clearFavouritesState } from '../favourites/favouritesSlice';
import { FoodieHeader } from '../../components/FoodieHeader';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

export const ProfileScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const favourites = useAppSelector((state) => state.favourites.items);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of Foodie? Your saved recipes will remain securely stored on your account.',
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
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header with Foodie Logo & Leaf */}
      <FoodieHeader
        subtitle="CHEF ACCOUNT"
        title="Profile"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {user?.image ? (
              <Image source={{ uri: user.image }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>{initial}</Text>
              </View>
            )}
            <View style={styles.verifiedBadge}>
              <Feather name="check" size={12} color={colors.textInverse} />
            </View>
          </View>

          <Text style={styles.userName}>
            {user ? `${user.firstName} ${user.lastName}` : 'Foodie Member'}
          </Text>
          <Text style={styles.userUsername}>@{user?.username || 'foodie'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'emily.johnson@x.dummyjson.com'}</Text>
        </View>

        {/* 3-Column Stats Row */}
        <View style={styles.statsCard}>
          <View style={styles.statCol}>
            <Text style={styles.statNumber}>{favourites.length}</Text>
            <Text style={styles.statLabel}>Saved Recipes</Text>
          </View>
          <View style={styles.statSeparator} />
          <View style={styles.statCol}>
            <Text style={styles.statNumber}>14</Text>
            <Text style={styles.statLabel}>Cuisines</Text>
          </View>
          <View style={styles.statSeparator} />
          <View style={styles.statCol}>
            <Text style={styles.statNumber}>Pro</Text>
            <Text style={styles.statLabel}>Foodie Tier</Text>
          </View>
        </View>

        {/* Culinary Preferences Section */}
        <View style={styles.sectionGroup}>
          <Text style={styles.groupHeading}>Culinary Preferences</Text>
          <View style={styles.groupCard}>
            <TouchableOpacity style={styles.groupItem} activeOpacity={0.7}>
              <View style={[styles.itemIconBox, { backgroundColor: colors.accentGreenLight }]}>
                <Feather name="heart" size={18} color={colors.accentGreenDark} />
              </View>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>Favorite Cuisines</Text>
                <Text style={styles.itemDescription}>Italian, Japanese, Indian, British</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </TouchableOpacity>

            <View style={styles.itemDivider} />

            <TouchableOpacity style={styles.groupItem} activeOpacity={0.7}>
              <View style={[styles.itemIconBox, { backgroundColor: colors.accentAmberLight }]}>
                <Feather name="sliders" size={18} color={colors.accentAmber} />
              </View>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>Measurement Units</Text>
                <Text style={styles.itemDescription}>Metric (Grams) & Imperial (Cups)</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Security & System */}
        <View style={styles.sectionGroup}>
          <Text style={styles.groupHeading}>Session & Storage</Text>
          <View style={styles.groupCard}>
            <View style={styles.groupItem}>
              <View style={[styles.itemIconBox, { backgroundColor: colors.primaryLight }]}>
                <Feather name="shield" size={18} color={colors.primary} />
              </View>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>Encrypted Token Storage</Text>
                <Text style={styles.itemDescription}>Protected via Expo SecureStore</Text>
              </View>
              <Feather name="check-circle" size={16} color={colors.accentGreen} />
            </View>

            <View style={styles.itemDivider} />

            <View style={styles.groupItem}>
              <View style={[styles.itemIconBox, { backgroundColor: colors.backgroundSecondary }]}>
                <Feather name="database" size={18} color={colors.textSecondary} />
              </View>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>Account Persistence</Text>
                <Text style={styles.itemDescription}>Isolated per-user AsyncStorage</Text>
              </View>
              <Feather name="check-circle" size={16} color={colors.accentGreen} />
            </View>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity
          style={styles.signOutButton}
          onPress={handleLogout}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Sign out of Foodie"
        >
          <Feather name="log-out" size={18} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionLabel}>Foodie v1.0.0 • Mobile Recipe Discovery</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: spacing.sm,
    paddingBottom: 100,
    gap: spacing.xl,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },
  avatarFallback: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    ...typography.h1,
    fontSize: 36,
    color: colors.primary,
    fontWeight: '800',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accentGreen,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  userUsername: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 2,
  },
  userEmail: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
  statSeparator: {
    width: 1,
    height: 30,
    backgroundColor: colors.surfaceBorder,
  },
  sectionGroup: {
    gap: spacing.sm,
  },
  groupHeading: {
    ...typography.captionBold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 11,
    marginLeft: 4,
  },
  groupCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    overflow: 'hidden',
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    minHeight: 52,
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
    fontWeight: '700',
    color: colors.textPrimary,
  },
  itemDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemDivider: {
    height: 1,
    backgroundColor: colors.surfaceBorder,
    marginLeft: 66,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primaryBorder,
    marginTop: spacing.xs,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  signOutButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
  },
  versionLabel: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: -spacing.sm,
  },
});
