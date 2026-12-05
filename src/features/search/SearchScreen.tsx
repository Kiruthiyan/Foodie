import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { useAppSelector } from '../../store/hooks';
import {
  useGetCategoriesQuery,
  useSearchRecipesByNameQuery,
  useFilterByCategoryQuery,
  MealSummary,
} from '../../api/mealDbApi';
import { useFavouriteActions } from '../favourites/useFavouriteActions';
import { FoodieHeader } from '../../components/FoodieHeader';
import { SearchBar } from '../../components/SearchBar';
import { CategoryChips } from '../../components/CategoryChips';
import { RecipeCard } from '../../components/RecipeCard';
import { LoadingState, ErrorState, EmptyState } from '../../components/States';
import { useDebounce } from '../../utils/debounce';
import { RootStackParamList, MainTabParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';

type SearchScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'SearchTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface SearchScreenProps {
  navigation: SearchScreenNavigationProp;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ navigation }) => {
  const favourites = useAppSelector((state) => state.favourites.items);
  const { colors } = useTheme();

  const [rawSearchQuery, setRawSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Debounce search input (350ms) to ensure API call is not executed on every keystroke
  const debouncedQuery = useDebounce(rawSearchQuery, 350);

  // Categories
  const { data: categories = [] } = useGetCategoriesQuery();

  const hasCategoryFilter = selectedCategory !== 'All';

  // Search by name API query (skipped when a specific category dataset is active)
  const {
    data: searchResults = [],
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    isError: isSearchError,
    refetch: refetchSearch,
  } = useSearchRecipesByNameQuery(debouncedQuery, { skip: hasCategoryFilter });

  // Category filter API query
  const {
    data: categoryResults = [],
    isLoading: isCategoryLoading,
    isFetching: isCategoryFetching,
    isError: isCategoryError,
    refetch: refetchCategory,
  } = useFilterByCategoryQuery(selectedCategory, { skip: !hasCategoryFilter });

  // Combined smart filtering: Name query AND category filter applied together
  const filteredMeals = useMemo(() => {
    if (hasCategoryFilter) {
      const trimmed = debouncedQuery.trim();
      if (trimmed.length > 0) {
        const queryLower = trimmed.toLowerCase();
        return categoryResults.filter((meal) =>
          meal.strMeal.toLowerCase().includes(queryLower)
        );
      }
      return categoryResults;
    }

    return searchResults;
  }, [hasCategoryFilter, categoryResults, debouncedQuery, searchResults]);

  const isLoading = hasCategoryFilter ? isCategoryLoading : isSearchLoading;
  const isFetching = hasCategoryFilter ? isCategoryFetching : isSearchFetching;
  const isError = hasCategoryFilter ? isCategoryError : isSearchError;
  const isDebouncing = rawSearchQuery.trim() !== debouncedQuery.trim();

  const handleClearFilters = () => {
    setRawSearchQuery('');
    setSelectedCategory('All');
  };

  const { toggle } = useFavouriteActions();
  const handleToggleFavourite = (meal: MealSummary) =>
    toggle({
      idMeal: meal.idMeal,
      strMeal: meal.strMeal,
      strMealThumb: meal.strMealThumb,
      strCategory: meal.strCategory || (selectedCategory !== 'All' ? selectedCategory : undefined),
      strArea: meal.strArea,
    });

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <FoodieHeader title="Find Recipes" />

      <SearchBar
        value={rawSearchQuery}
        onChangeText={setRawSearchQuery}
        onClear={() => setRawSearchQuery('')}
        placeholder="Search by recipe name..."
      />

      <CategoryChips
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* Status bar: result count & subtle searching indicator */}
      {!isLoading && !isError && (
        <View style={styles.statusRow}>
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            {filteredMeals.length} {filteredMeals.length === 1 ? 'recipe' : 'recipes'}
            {hasCategoryFilter ? ` in ${selectedCategory}` : ''}
            {debouncedQuery.trim() ? ` matching "${debouncedQuery.trim()}"` : ''}
          </Text>
          {(rawSearchQuery.length > 0 || hasCategoryFilter) && !(isFetching || isDebouncing) && (
            <Pressable
              onPress={handleClearFilters}
              style={styles.resetButton}
              accessibilityRole="button"
              accessibilityLabel="Reset search and category filter"
            >
              <Feather name="rotate-ccw" size={13} color={colors.primaryAccent} />
              <Text style={[styles.fetchingText, { color: colors.primaryAccent }]}>Reset</Text>
            </Pressable>
          )}
          {(isFetching || isDebouncing) && (
            <View style={styles.fetchingPill}>
              <ActivityIndicator size="small" color={colors.primaryAccent} />
              <Text style={[styles.fetchingText, { color: colors.primaryAccent }]}>Updating</Text>
            </View>
          )}
        </View>
      )}

      {/* Results Content Area */}
      <View style={styles.content}>
        {isLoading ? (
          <LoadingState message="Searching recipes..." />
        ) : isError ? (
          <ErrorState
            onRetry={() => {
              if (hasCategoryFilter) {
                refetchCategory();
              } else {
                refetchSearch();
              }
            }}
          />
        ) : filteredMeals.length === 0 ? (
          <EmptyState
            icon="search"
            title="No recipes found"
            message={
              rawSearchQuery.trim()
                ? `No dishes matched "${rawSearchQuery.trim()}" in ${selectedCategory}.`
                : `No recipes found in ${selectedCategory}.`
            }
            actionLabel="Clear filters"
            onAction={handleClearFilters}
          />
        ) : (
          <FlatList
            data={filteredMeals}
            keyExtractor={(item) => item.idMeal}
            numColumns={1}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={true}
            initialNumToRender={10}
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
                  horizontal={true}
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: spacing.xs,
    minHeight: 44,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 44,
    paddingLeft: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  fetchingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  fetchingText: {
    fontSize: 12,
    fontWeight: '600',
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
