import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { useAppSelector } from '../../store/hooks';
import { useFavouriteActions } from './useFavouriteActions';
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
  const favourites = useAppSelector((state) => state.favourites.items);
  const { colors } = useTheme();
  const { toggle } = useFavouriteActions();

  const countSubtitle =
    favourites.length === 1 ? '1 saved recipe' : `${favourites.length} saved recipes`;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <FoodieHeader subtitle={countSubtitle} title="Favourites" />

      <View style={styles.content}>
        {favourites.length === 0 ? (
          <EmptyState
            icon="heart"
            title="No favourites yet"
            message="Tap the heart on any recipe to save it here for later."
            actionLabel="Browse Recipes"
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
                onToggleFavourite={() => toggle(item)}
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
  content: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: spacing.xs,
    paddingBottom: 24,
  },
});
