import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { restoreSession } from '../features/auth/authSlice';
import { loadFavouritesForUser } from '../features/favourites/favouritesSlice';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { RecipeDetailsScreen } from '../features/recipes/RecipeDetailsScreen';
import { RootStackParamList } from './types';
import { useTheme } from '../theme/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isRestoringSession, user } = useAppSelector((state) => state.auth);
  const { navigationTheme, colors } = useTheme();

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  // When user is authenticated, load their favourites immediately
  useEffect(() => {
    if (user?.id) {
      dispatch(loadFavouritesForUser(user.id));
    }
  }, [user?.id, dispatch]);

  if (isRestoringSession) {
    return (
      <View style={[styles.restoringContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primaryAccent} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="RecipeDetails"
              component={RecipeDetailsScreen}
              options={{
                animation: 'slide_from_right',
              }}
            />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  restoringContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
