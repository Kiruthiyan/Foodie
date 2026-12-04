import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Image,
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

  const featuredMeal = !isCategoryFilter && meals.length > 0 ? meals[0] : null;
  const gridMeals = featuredMeal ? meals.slice(1) : meals;

  const onRefresh = async () => {
    setRefreshing(true);
    if (isCategoryFilter) {
      await refetchCategory();
    } else {
      await refetchDefault();
    }
    setRefreshing(false);
  };

  const handleToggleFavourite = (meal: MealSummary) => {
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
  };

  const userInitial = user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'U';
  const userName = user?.firstName ? user.firstName : 'Foodie';
  const isFeaturedFav = featuredMeal
    ? favourites.some((f) => f.idMeal === featuredMeal.idMeal)
    : false;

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
                {featuredMeal && (
                  <TouchableOpacity
                    style={[
                      styles.featuredCard,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() =>
                      navigation.navigate('RecipeDetails', { recipeId: featuredMeal.idMeal })
                    }
                    activeOpacity={0.92}
                    accessibilityRole="button"
                    accessibilityLabel={`Featured recipe: ${featuredMeal.strMeal}`}
                  >
                    <Image
                      source={{ uri: featuredMeal.strMealThumb }}
                      style={styles.featuredImage}
                      resizeMode="cover"
                    />
                    <View style={styles.featuredScrimLayer1} />
                    <View style={styles.featuredScrimLayer2} />
                    <View style={styles.featuredScrimLayer3} />

                    <View style={styles.featuredTopRow}>
                      <View style={[styles.featuredBadge, { backgroundColor: colors.primary }]}>
                        <Text style={[styles.featuredBadgeText, { color: colors.textInverse }]}>
                          FEATURED
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.featuredHeartTouchTarget}
                        onPress={() => handleToggleFavourite(featuredMeal)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isFeaturedFav }}
                        accessibilityLabel={
                          isFeaturedFav
                            ? `Remove ${featuredMeal.strMeal} from favourites`
                            : `Add ${featuredMeal.strMeal} to favourites`
                        }
                      >
                        <View
                          style={[
                            styles.featuredHeartBtn,
                            {
                              backgroundColor: isFeaturedFav
                                ? colors.primary
                                : 'rgba(255, 255, 255, 0.94)',
                            },
                          ]}
                        >
                          <Feather
                            name="heart"
                            size={16}
                            color={isFeaturedFav ? colors.textInverse : '#1C1917'}
                          />
                          {isFeaturedFav && (
                            <View
                              style={[
                                styles.savedCheckBadge,
                                { backgroundColor: colors.accentGreen },
                              ]}
                            >
                              <Feather name="check" size={8} color={colors.textInverse} />
                            </View>
                          )}
                        </View>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.featuredBottom}>
                      <View style={styles.featuredTagsRow}>
                        {featuredMeal.strCategory ? (
                          <View
                            style={[
                              styles.featuredCategoryPill,
                              { backgroundColor: colors.accentGreen },
                            ]}
                          >
                            <Text style={[styles.featuredCategoryText, { color: colors.textInverse }]}>
                              {featuredMeal.strCategory}
                            </Text>
                          </View>
                        ) : null}
                        {featuredMeal.strArea ? (
                          <Text style={styles.featuredAreaText}>{featuredMeal.strArea}</Text>
                        ) : null}
                      </View>
                      <Text style={styles.featuredTitle} numberOfLines={2}>
                        {featuredMeal.strMeal}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}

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
            renderItem={({ item }) => {
              const isFav = favourites.some((f) => f.idMeal === item.idMeal);
              return (
                <RecipeCard
                  id={item.idMeal}
                  title={item.strMeal}
                  thumbnail={item.strMealThumb}
                  category={
                    item.strCategory || (selectedCategory !== 'All' ? selectedCategory : undefined)
                  }
                  area={item.strArea}
                  isFavourite={isFav}
                  onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.idMeal })}
                  onToggleFavourite={() => handleToggleFavourite(item)}
                />
              );
            }}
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
  searchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  searchBadgeText: {
    fontSize: 11,
    fontWeight: '700',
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
    marginBottom: spacing.sm,
  },
  featuredCard: {
    width: '100%',
    height: 168,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: spacing.md,
    borderWidth: 1,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredScrimLayer1: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 112,
    backgroundColor: 'rgba(18, 16, 14, 0.14)',
  },
  featuredScrimLayer2: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 84,
    backgroundColor: 'rgba(18, 16, 14, 0.28)',
  },
  featuredScrimLayer3: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 56,
    backgroundColor: 'rgba(18, 16, 14, 0.42)',
  },
  featuredTopRow: {
    position: 'absolute',
    top: 8,
    left: 12,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featuredBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  featuredBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  featuredHeartTouchTarget: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredHeartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedCheckBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  featuredBottom: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
  },
  featuredTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  featuredCategoryPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  featuredCategoryText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  featuredAreaText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 12,
    fontWeight: '600',
  },
  featuredTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 24,
    letterSpacing: -0.2,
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
