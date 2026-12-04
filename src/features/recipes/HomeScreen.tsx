import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  useGetCategoriesQuery,
  useSearchRecipesByNameQuery,
  useFilterByCategoryQuery,
  MealSummary,
} from '../../api/mealDbApi';
import {
  toggleFavouriteRecipe,
  loadFavouritesForUser,
} from '../favourites/favouritesSlice';
import { FoodieHeader } from '../../components/FoodieHeader';
import { FeaturedCarousel } from '../../components/FeaturedCarousel';
import { partitionFeaturedMeals } from '../../components/carouselUtils';
import { RecipeCard } from '../../components/RecipeCard';
import { CategoryChips } from '../../components/CategoryChips';
import { RecipeSkeletonGrid, ErrorState, EmptyState } from '../../components/States';
import { RootStackParamList, MainTabParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, layout } from '../../theme/spacing';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { items: favourites, isInitialized } = useAppSelector((state) => state.favourites);
  const { colors, typography } = useTheme();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Initialize favourites for signed-in user
  useEffect(() => {
    if (user?.id && !isInitialized) {
      dispatch(loadFavouritesForUser(user.id));
    }
  }, [user?.id, isInitialized, dispatch]);

  // Categories query
  const { data: categories = [] } = useGetCategoriesQuery();

  // Recipe queries: If "All", search default (''); if category selected, filter by category
  const isCategoryFilter = selectedCategory !== 'All';

  const {
    data: defaultMeals = [],
    isLoading: isLoadingDefault,
    isError: isErrorDefault,
    refetch: refetchDefault,
  } = useSearchRecipesByNameQuery('', { skip: isCategoryFilter });

  const {
    data: categoryMeals = [],
    isLoading: isLoadingCategory,
    isError: isErrorCategory,
    refetch: refetchCategory,
  } = useFilterByCategoryQuery(selectedCategory, { skip: !isCategoryFilter });

  const meals: MealSummary[] = isCategoryFilter ? categoryMeals : defaultMeals;
  const isLoadingMeals = isCategoryFilter ? isLoadingCategory : isLoadingDefault;
  const isError = isCategoryFilter ? isErrorCategory : isErrorDefault;

  const { featured: featuredMeals, remaining: gridMeals } = useMemo(
    () => partitionFeaturedMeals(meals),
    [meals]
  );

  const favouriteIds = useMemo(
    () => new Set(favourites.map((f) => f.idMeal)),
    [favourites]
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (isCategoryFilter) {
      await refetchCategory();
    } else {
      await refetchDefault();
    }
    setRefreshing(false);
  }, [isCategoryFilter, refetchCategory, refetchDefault]);

  const handleToggleFavourite = useCallback(
    (meal: MealSummary) => {
      if (user?.id) {
        dispatch(
          toggleFavouriteRecipe({
            recipe: {
              idMeal: meal.idMeal,
              strMeal: meal.strMeal,
              strMealThumb: meal.strMealThumb,
              strCategory: meal.strCategory || selectedCategory,
              strArea: meal.strArea,
            },
            userId: user.id,
          })
        );
      }
    },
    [dispatch, user?.id, selectedCategory]
  );

  const handlePressRecipe = useCallback(
    (recipeId: string) => {
      navigation.navigate('RecipeDetails', { recipeId });
    },
    [navigation]
  );

  const userInitial = user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'U';
  const userName = user?.firstName ? user.firstName : 'Foodie';

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <FoodieHeader
        showProfileAvatar={true}
        avatarUrl={user?.image}
        userInitial={userInitial}
        onProfilePress={() => navigation.navigate('ProfileTab')}
        title={`Hello, ${userName}`}
      />

      {/* Search Prompt Bar */}
      <TouchableOpacity
        style={[
          styles.searchPromptButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.surfaceBorder,
          },
        ]}
        onPress={() => navigation.navigate('SearchTab')}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Open Smart Search"
      >
        <Feather name="search" size={18} color={colors.textMuted} style={{ marginRight: 10 }} />
        <Text
          style={[typography.body, styles.searchPromptText, { color: colors.textMuted }]}
          numberOfLines={1}
        >
          Search recipes...
        </Text>
      </TouchableOpacity>

      {/* Category Filter Chips */}
      <CategoryChips
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* Main Content Area */}
      <View style={styles.contentArea}>
        {isLoadingMeals && !refreshing && meals.length === 0 ? (
          <RecipeSkeletonGrid count={4} />
        ) : isError && meals.length === 0 ? (
          <ErrorState onRetry={onRefresh} />
        ) : meals.length === 0 ? (
          <EmptyState
            icon="search"
            title="No recipes found"
            message={`No recipes currently available in ${selectedCategory}.`}
            actionLabel="View All Categories"
            onAction={() => setSelectedCategory('All')}
          />
        ) : (
          <FlatList
            data={gridMeals}
            keyExtractor={(item) => item.idMeal}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={true}
            initialNumToRender={8}
            ListHeaderComponent={
              <View style={styles.listHeaderContainer}>
                {featuredMeals.length > 0 && (
                  <FeaturedCarousel
                    meals={featuredMeals}
                    favouriteIds={favouriteIds}
                    selectedCategory={selectedCategory}
                    onPressRecipe={handlePressRecipe}
                    onToggleFavourite={handleToggleFavourite}
                  />
                )}

                {gridMeals.length > 0 && (
                  <View style={styles.sectionHeaderRow}>
                    <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                      {isCategoryFilter ? `${selectedCategory} Recipes` : 'Explore Recipes'}
                    </Text>
                    <Text
                      style={[
                        styles.sectionCountText,
                        {
                          color: colors.textSecondary,
                          backgroundColor: colors.surface,
                          borderColor: colors.surfaceBorder,
                        },
                      ]}
                    >
                      {meals.length} {meals.length === 1 ? 'dish' : 'dishes'}
                    </Text>
                  </View>
                )}
              </View>
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primaryAccent}
                colors={[colors.primaryAccent]}
              />
            }
            renderItem={({ item }) => (
              <RecipeCard
                id={item.idMeal}
                title={item.strMeal}
                thumbnail={item.strMealThumb}
                category={
                  item.strCategory || (selectedCategory !== 'All' ? selectedCategory : undefined)
                }
                area={item.strArea}
                isFavourite={favouriteIds.has(item.idMeal)}
                onPress={() => handlePressRecipe(item.idMeal)}
                onToggleFavourite={() => handleToggleFavourite(item)}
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
  searchPromptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    minHeight: layout.minTouchTarget,
    borderWidth: 1,
    borderRadius: 14,
  },
  searchPromptText: {
    flex: 1,
    fontSize: 14,
  },
  contentArea: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: spacing.xs,
    paddingBottom: 28,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  listHeaderContainer: {
    marginBottom: spacing.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  sectionCountText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
