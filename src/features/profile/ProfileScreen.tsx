import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, ScrollView, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logoutUser } from '../auth/authSlice';
import { clearFavouritesState } from '../favourites/favouritesSlice';
import { FoodieHeader } from '../../components/FoodieHeader';
import { MainTabParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { layout } from '../../theme/spacing';
import { haptics } from '../../utils/haptics';
import appConfig from '../../../app.json';

type Props = BottomTabScreenProps<MainTabParamList, 'ProfileTab'>;

export const getInitials = (firstName?: string, lastName?: string): string => {
  const initials = [firstName, lastName]
    .map((n) => (n ? n.trim().charAt(0).toUpperCase() : ''))
    .join('');
  return initials || 'F';
};

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const savedCount = useAppSelector((state) => state.favourites.items.length);
  const { colors, isDark, toggleTheme } = useTheme();
  const [avatarError, setAvatarError] = useState(false);

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out of Foodie?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          dispatch(clearFavouritesState());
          await dispatch(logoutUser());
        },
      },
    ]);
  };

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Foodie Member';
  const version = appConfig.expo.version;

  const rowStyle = [styles.row, { borderBottomColor: colors.border }];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <FoodieHeader title="Profile" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.identity}>
          {user?.image && !avatarError ? (
            <Image
              source={{ uri: user.image }}
              style={[styles.avatar, { backgroundColor: colors.backgroundSecondary }]}
              onError={() => setAvatarError(true)}
              accessibilityLabel={`${fullName} avatar`}
            />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.initials, { color: colors.primary }]}>
                {getInitials(user?.firstName, user?.lastName)}
              </Text>
            </View>
          )}
          <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
            {fullName}
          </Text>
          {user?.username ? (
            <Text style={[styles.username, { color: colors.textSecondary }]} numberOfLines={1}>
              @{user.username}
            </Text>
          ) : null}
          {user?.email ? (
            <Text style={[styles.email, { color: colors.textSecondary }]} numberOfLines={1}>
              {user.email}
            </Text>
          ) : null}
        </View>

        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable
            style={rowStyle}
            onPress={() => {
              haptics.light();
              navigation.navigate('FavouritesTab');
            }}
            accessibilityRole="button"
            accessibilityLabel={`Saved recipes, ${savedCount}. Open favourites`}
          >
            <Feather name="heart" size={20} color={colors.primary} />
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>Saved Recipes</Text>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>{savedCount}</Text>
            <Feather name="chevron-right" size={18} color={colors.textSecondary} />
          </Pressable>

          <View style={[styles.row, styles.lastRow]}>
            <Feather name={isDark ? 'moon' : 'sun'} size={20} color={colors.primary} />
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={() => {
                haptics.light();
                toggleTheme();
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={isDark ? colors.onPrimary : '#FFFFFF'}
              accessibilityLabel="Dark mode"
            />
          </View>
        </View>

        <Pressable
          style={[styles.signOut, { borderColor: colors.error }]}
          onPress={handleLogout}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
        >
          <Feather name="log-out" size={18} color={colors.error} />
          <Text style={[styles.signOutText, { color: colors.error }]}>Sign Out</Text>
        </Pressable>

        <Text style={[styles.version, { color: colors.textMuted }]}>Foodie v{version}</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 },
  identity: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 88, height: 88, borderRadius: 44, marginBottom: 12 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 32, fontWeight: '700' },
  name: { fontSize: 20, fontWeight: '700', letterSpacing: -0.2 },
  username: { fontSize: 14, fontWeight: '500', marginTop: 2 },
  email: { fontSize: 13, marginTop: 2 },
  group: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  lastRow: { borderBottomWidth: 0 },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  rowValue: { fontSize: 15, fontWeight: '600' },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: layout.minTouchTarget + 4,
    borderWidth: 1.5,
    borderRadius: 12,
    marginTop: 24,
  },
  signOutText: { fontSize: 15, fontWeight: '700' },
  version: { textAlign: 'center', fontSize: 12, marginTop: 20 },
});
