import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { removeFavouriteRecipe } from './favouritesSlice';
import { FoodieHeader } from '../../components/FoodieHeader';
import { RecipeCard } from '../../components/RecipeCard';
import { EmptyState } from '../../components/States';
import { RootStackParamList, MainTabParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';

type FavouritesScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'FavouritesTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface FavouritesScreenProps {
  navigation: FavouritesScreenNavigationProp;
}

export const FavouritesScreen: React.FC<FavouritesScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const favourites = useAppSelector((state) => state.favourites.items);
  const { colors } = useTheme();
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = setTimeout(() => setFeedbackMessage(null), 2500);
    return () => clearTimeout(timer);
  }, [feedbackMessage]);

  const handleRemove = async (recipeId: string, recipeName: string) => {
    if (user?.id) {
      await dispatch(removeFavouriteRecipe({ recipeId, userId: user.id }));
      setFeedbackMessage(`Removed "${recipeName}" from favourites`);
    }
  };

  const countSubtitle =
    favourites.length === 1
      ? '1 SAVED RECIPE'
      : `${favourites.length} SAVED RECIPES`;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <FoodieHeader subtitle={countSubtitle} title="Favourites" />

      {feedbackMessage && (
        <View
          style={[
            styles.feedbackBanner,
            {
              backgroundColor: colors.surface,
              borderColor: colors.surfaceBorder,
            },
          ]}
          accessibilityLiveRegion="polite"
        >
          <Feather
            name="check-circle"
            size={15}
            color={colors.accentGreen}
            style={{ marginRight: 8 }}
          />
          <Text style={[styles.feedbackText, { color: colors.textPrimary }]} numberOfLines={1}>
            {feedbackMessage}
          </Text>
        </View>
      )}

      <View style={styles.content}>
        {favourites.length === 0 ? (
          <EmptyState
            icon="heart"
            title="No favourites yet"
            message="Discover delicious meals and tap the heart icon to save recipes to your collection."
            actionLabel="Browse recipes"
            onAction={() => navigation.navigate('HomeTab')}
          />
        ) : (
          <FlatList
            data={favourites}
            keyExtractor={(item) => item.idMeal}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <RecipeCard
                id={item.idMeal}
                title={item.strMeal}
                thumbnail={item.strMealThumb}
                category={item.strCategory}
                area={item.strArea}
                isFavourite={true}
                horizontal={true}
                onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.idMeal })}
                onToggleFavourite={() => handleRemove(item.idMeal, item.strMeal)}
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    borderWidth: 1,
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: spacing.xs,
    paddingBottom: 24,
  },
});
