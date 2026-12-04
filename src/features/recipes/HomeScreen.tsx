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
import { LoadingState, ErrorState, EmptyState } from '../../components/States';
import { RootStackParamList, MainTabParamList } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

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

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Initialize favourites for signed-in user
  useEffect(() => {
    if (user?.id && !isInitialized) {
      dispatch(loadFavouritesForUser(user.id));
    }
  }, [user?.id, isInitialized, dispatch]);

  // Categories query
  const {
    data: categories = [],
  } = useGetCategoriesQuery();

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

  const featuredMeal = (!isCategoryFilter && meals.length > 0) ? meals[0] : null;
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

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Modern Header */}
      <FoodieHeader
        showProfileAvatar={true}
        avatarUrl={user?.image}
        userInitial={userInitial}
        onProfilePress={() => navigation.navigate('ProfileTab')}
        subtitle="EXPLORE DELICIOUS RECIPES"
        title={`Hello, ${userName}`}
      />

      {/* Modern Search Prompt Bar */}
      <TouchableOpacity
        style={styles.searchPromptButton}
        onPress={() => navigation.navigate('SearchTab')}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Open Smart Search"
      >
        <Feather name="search" size={18} color={colors.textMuted} style={{ marginRight: 10 }} />
        <Text style={styles.searchPromptText}>Search recipes, ingredients...</Text>
        <View style={styles.searchBadge}>
          <Feather name="sliders" size={12} color={colors.primary} style={{ marginRight: 4 }} />
          <Text style={styles.searchBadgeText}>Smart</Text>
        </View>
      </TouchableOpacity>

      {/* Category Filter Chips */}
      <CategoryChips
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* Main Content Area */}
      <View style={styles.contentArea}>
        {isLoadingMeals && !refreshing ? (
          <LoadingState message="Discovering mouthwatering recipes..." />
        ) : isError ? (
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
            ListHeaderComponent={
              <View style={styles.listHeaderContainer}>
                {featuredMeal && (
                  <TouchableOpacity
                    style={styles.featuredCard}
                    onPress={() => navigation.navigate('RecipeDetails', { recipeId: featuredMeal.idMeal })}
                    activeOpacity={0.92}
                    accessibilityRole="button"
                    accessibilityLabel={`Featured: ${featuredMeal.strMeal}`}
                  >
                    <Image
                      source={{ uri: featuredMeal.strMealThumb }}
                      style={styles.featuredImage}
                      resizeMode="cover"
                    />
                    <View style={styles.featuredOverlay} />

                    {/* Top Row: Chef Badge + Heart */}
                    <View style={styles.featuredTopRow}>
                      <View style={styles.featuredBadge}>
                        <Text style={styles.featuredBadgeText}>✨ CHEF&apos;S RECOMMENDATION</Text>
                      </View>
                      <TouchableOpacity
                        style={[
                          styles.featuredHeartBtn,
                          favourites.some((f) => f.idMeal === featuredMeal.idMeal) && styles.featuredHeartBtnActive,
                        ]}
                        onPress={() => handleToggleFavourite(featuredMeal)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Save featured recipe"
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Feather
                          name="heart"
                          size={16}
                          color={
                            favourites.some((f) => f.idMeal === featuredMeal.idMeal)
                              ? colors.primary
                              : colors.textPrimary
                          }
                        />
                      </TouchableOpacity>
                    </View>

                    {/* Bottom: Title & Metadata */}
                    <View style={styles.featuredBottom}>
                      <View style={styles.featuredTagsRow}>
                        {featuredMeal.strCategory && (
                          <View style={styles.featuredCategoryPill}>
                            <Text style={styles.featuredCategoryText}>{featuredMeal.strCategory}</Text>
                          </View>
                        )}
                        {featuredMeal.strArea && (
                          <Text style={styles.featuredAreaText}>{featuredMeal.strArea} Cuisine</Text>
                        )}
                      </View>
                      <Text style={styles.featuredTitle} numberOfLines={2}>
                        {featuredMeal.strMeal}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}

                {/* Section Header */}
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>
                    {isCategoryFilter ? `${selectedCategory} Recipes` : 'Popular Recipes'}
                  </Text>
                  <Text style={styles.sectionCountText}>
                    {meals.length} {meals.length === 1 ? 'dish' : 'dishes'}
                  </Text>
                </View>
              </View>
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            renderItem={({ item }) => {
              const isFav = favourites.some((f) => f.idMeal === item.idMeal);
              return (
                <RecipeCard
                  id={item.idMeal}
                  title={item.strMeal}
                  thumbnail={item.strMealThumb}
                  category={item.strCategory || (selectedCategory !== 'All' ? selectedCategory : undefined)}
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
    backgroundColor: colors.background,
  },
  searchPromptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  searchPromptText: {
    flex: 1,
    ...typography.body,
    color: colors.textMuted,
  },
  searchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  searchBadgeText: {
    ...typography.captionBold,
    color: colors.primary,
    fontSize: 11,
  },
  contentArea: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: spacing.sm,
    paddingBottom: 100,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  listHeaderContainer: {
    marginBottom: spacing.md,
  },
  featuredCard: {
    width: '100%',
    height: 210,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: spacing.lg,
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  featuredTopRow: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featuredBadge: {
    backgroundColor: 'rgba(229, 65, 45, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  featuredBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  featuredHeartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  featuredHeartBtnActive: {
    backgroundColor: '#FFFFFF',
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
    marginBottom: 6,
  },
  featuredCategoryPill: {
    backgroundColor: colors.accentGreen,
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
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 11,
    fontWeight: '600',
  },
  featuredTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 25,
    letterSpacing: -0.3,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  sectionCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
});
