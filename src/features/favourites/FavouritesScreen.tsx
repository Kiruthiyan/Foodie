import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleFavouriteRecipe, removeFavouriteRecipe } from './favouritesSlice';
import { FavouriteRecipe } from './favouritesStorage';
import { FoodieHeader } from '../../components/FoodieHeader';
import { RecipeCard } from '../../components/RecipeCard';
import { EmptyState } from '../../components/States';
import { RootStackParamList, MainTabParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, layout } from '../../theme/spacing';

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
  const [lastRemoved, setLastRemoved] = useState<FavouriteRecipe | null>(null);

  useEffect(() => {
    if (!lastRemoved) return;
    const timer = setTimeout(() => setLastRemoved(null), 4000);
    return () => clearTimeout(timer);
  }, [lastRemoved]);

  const handleRemove = async (item: FavouriteRecipe) => {
    if (user?.id) {
      await dispatch(removeFavouriteRecipe({ recipeId: item.idMeal, userId: user.id }));
      setLastRemoved(item);
    }
  };

  const handleUndo = async () => {
    if (lastRemoved && user?.id) {
      const toRestore = lastRemoved;
      setLastRemoved(null);
      const alreadyRestored = favourites.some((item) => item.idMeal === toRestore.idMeal);
      if (alreadyRestored) {
        return;
      }
      await dispatch(
        toggleFavouriteRecipe({
          recipe: {
            idMeal: toRestore.idMeal,
            strMeal: toRestore.strMeal,
            strMealThumb: toRestore.strMealThumb,
            strCategory: toRestore.strCategory,
            strArea: toRestore.strArea,
          },
          userId: user.id,
        })
      );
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

      {lastRemoved && (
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
            Removed &ldquo;{lastRemoved.strMeal}&rdquo;
          </Text>
          <TouchableOpacity
            style={styles.undoButton}
            onPress={handleUndo}
            accessibilityRole="button"
            accessibilityLabel={`Undo removing ${lastRemoved.strMeal}`}
          >
            <Text style={[styles.undoText, { color: colors.primaryAccent }]}>Undo</Text>
          </TouchableOpacity>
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
                onToggleFavourite={() => handleRemove(item)}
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
  undoButton: {
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  undoText: {
    fontSize: 13,
    fontWeight: '700',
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
