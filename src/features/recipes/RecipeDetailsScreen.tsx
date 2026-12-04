import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { useGetRecipeByIdQuery } from '../../api/mealDbApi';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleFavouriteRecipe } from '../favourites/favouritesSlice';
import { LoadingState, ErrorState, EmptyState } from '../../components/States';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, layout } from '../../theme/spacing';

type RecipeDetailsProps = NativeStackScreenProps<RootStackParamList, 'RecipeDetails'>;

export const RecipeDetailsScreen: React.FC<RecipeDetailsProps> = ({ route, navigation }) => {
  const { recipeId } = route.params;
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const favourites = useAppSelector((state) => state.favourites.items);
  const { colors, typography } = useTheme();
  const [imageError, setImageError] = useState(false);

  // Independent fetch by ID
  const {
    data: recipe,
    isLoading,
    isError,
    refetch,
  } = useGetRecipeByIdQuery(recipeId);

  const isFavourite = favourites.some((item) => item.idMeal === recipeId);

  const instructionSteps = useMemo(() => {
    if (!recipe?.instructions) return [];
    return recipe.instructions
      .split(/\r?\n+/)
      .map((step) => step.trim())
      .filter((step) => step.length > 0);
  }, [recipe?.instructions]);

  const handleToggleFavourite = () => {
    if (recipe && user?.id) {
      dispatch(
        toggleFavouriteRecipe({
          recipe: {
            idMeal: recipe.id,
            strMeal: recipe.title,
            strMealThumb: recipe.thumbnail,
            strCategory: recipe.category,
            strArea: recipe.area,
          },
          userId: user.id,
        })
      );
    }
  };

  const handleOpenLink = (url?: string | null) => {
    if (url) {
      Linking.openURL(url).catch((err) => console.warn('Could not open link:', err));
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right', 'bottom']}
    >
      {/* Top Bar */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[
            styles.backPill,
            {
              backgroundColor: colors.surface,
              borderColor: colors.surfaceBorder,
            },
          ]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Back to recipes"
        >
          <Feather name="arrow-left" size={18} color={colors.textPrimary} />
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Back</Text>
        </TouchableOpacity>

        {recipe ? (
          <TouchableOpacity
            style={[
              styles.headerHeartBtn,
              {
                backgroundColor: isFavourite ? colors.primary : colors.surface,
                borderColor: isFavourite ? colors.primary : colors.surfaceBorder,
              },
            ]}
            onPress={handleToggleFavourite}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected: isFavourite }}
            accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Feather
              name="heart"
              size={18}
              color={isFavourite ? colors.textInverse : colors.textPrimary}
            />
            {isFavourite && (
              <View style={[styles.savedCheckBadge, { backgroundColor: colors.accentGreen }]}>
                <Feather name="check" size={8} color={colors.textInverse} />
              </View>
            )}
          </TouchableOpacity>
        ) : null}
      </View>

      {isLoading ? (
        <LoadingState message="Loading recipe details..." />
      ) : isError ? (
        <ErrorState message="Could not load this recipe." onRetry={refetch} />
      ) : !recipe ? (
        <EmptyState
          icon="alert-circle"
          title="Recipe Not Found"
          message="The requested recipe ID could not be retrieved."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Photo Hero */}
          <View style={[styles.imageContainer, { backgroundColor: colors.backgroundSecondary }]}>
            {!recipe.thumbnail || imageError ? (
              <View style={styles.imageFallback}>
                <Feather name="image" size={40} color={colors.textMuted} />
              </View>
            ) : (
              <Image
                source={{ uri: recipe.thumbnail }}
                style={styles.heroImage}
                resizeMode="cover"
                onError={() => setImageError(true)}
              />
            )}
          </View>

          {/* Details Body */}
          <View style={styles.body}>
            <View style={styles.tagRow}>
              <View
                style={[
                  styles.categoryBadge,
                  {
                    backgroundColor: colors.accentGreenLight,
                    borderColor: colors.accentGreenBorder,
                  },
                ]}
              >
                <Text style={[styles.categoryBadgeText, { color: colors.accentGreenDark }]}>
                  {recipe.category}
                </Text>
              </View>
              <View
                style={[
                  styles.areaBadge,
                  {
                    backgroundColor: colors.backgroundSecondary,
                    borderColor: colors.surfaceBorder,
                  },
                ]}
              >
                <Text style={[styles.areaBadgeText, { color: colors.textSecondary }]}>
                  {recipe.area} Cuisine
                </Text>
              </View>
            </View>

            <Text style={[typography.h1, styles.recipeTitle, { color: colors.textPrimary }]}>
              {recipe.title}
            </Text>

            {/* Tags */}
            {recipe.tags && recipe.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {recipe.tags.map((tag, idx) => (
                  <View
                    key={`${tag}-${idx}`}
                    style={[
                      styles.tagPill,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.surfaceBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.tagPillText, { color: colors.textSecondary }]}>#{tag}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Ingredients Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Feather
                  name="shopping-bag"
                  size={18}
                  color={colors.primaryAccent}
                  style={{ marginRight: 8 }}
                />
                <Text style={[typography.h3, styles.sectionTitle, { color: colors.textPrimary }]}>
                  Ingredients ({recipe.ingredients.length})
                </Text>
              </View>
              <View
                style={[
                  styles.ingredientsCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.surfaceBorder,
                  },
                ]}
              >
                {recipe.ingredients.map((item, idx) => (
                  <View
                    key={`${item.name}-${idx}`}
                    style={[
                      styles.ingredientRow,
                      idx !== recipe.ingredients.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: colors.surfaceBorder,
                      },
                    ]}
                  >
                    <View style={[styles.bulletDot, { backgroundColor: colors.primaryAccent }]} />
                    <Text style={[styles.ingredientName, { color: colors.textPrimary }]}>
                      {item.name}
                    </Text>
                    {item.measure ? (
                      <Text style={[styles.ingredientMeasure, { color: colors.accentGreenDark }]}>
                        {item.measure}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            </View>

            {/* Cooking Instructions */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Feather
                  name="book-open"
                  size={18}
                  color={colors.primaryAccent}
                  style={{ marginRight: 8 }}
                />
                <Text style={[typography.h3, styles.sectionTitle, { color: colors.textPrimary }]}>
                  Instructions
                </Text>
              </View>
              <View
                style={[
                  styles.instructionsCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.surfaceBorder,
                  },
                ]}
              >
                {instructionSteps.map((step, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.stepRow,
                      idx !== instructionSteps.length - 1 && {
                        marginBottom: spacing.md,
                      },
                    ]}
                  >
                    {instructionSteps.length > 1 ? (
                      <View
                        style={[
                          styles.stepNumberBadge,
                          {
                            backgroundColor: colors.primarySoft,
                            borderColor: colors.primaryBorder,
                          },
                        ]}
                      >
                        <Text style={[styles.stepNumberText, { color: colors.primaryAccent }]}>
                          {idx + 1}
                        </Text>
                      </View>
                    ) : null}
                    <Text style={[styles.instructionsText, { color: colors.textPrimary }]}>
                      {step}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Media / Source Actions (only if API provides URLs) */}
            {(recipe.youtubeUrl || recipe.sourceUrl) && (
              <View style={styles.linksRow}>
                {recipe.youtubeUrl ? (
                  <TouchableOpacity
                    style={[styles.linkButton, { backgroundColor: colors.primary }]}
                    onPress={() => handleOpenLink(recipe.youtubeUrl)}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel="Watch video tutorial on YouTube"
                  >
                    <Feather
                      name="video"
                      size={16}
                      color={colors.textInverse}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={[styles.linkButtonText, { color: colors.textInverse }]}>
                      Watch Video
                    </Text>
                  </TouchableOpacity>
                ) : null}
                {recipe.sourceUrl ? (
                  <TouchableOpacity
                    style={[
                      styles.linkButton,
                      {
                        backgroundColor: colors.surface,
                        borderWidth: 1.5,
                        borderColor: colors.surfaceBorder,
                      },
                    ]}
                    onPress={() => handleOpenLink(recipe.sourceUrl)}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel="View original recipe source"
                  >
                    <Feather
                      name="external-link"
                      size={16}
                      color={colors.textPrimary}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={[styles.linkButtonText, { color: colors.textPrimary }]}>
                      Source
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: spacing.xs,
    minHeight: layout.headerHeight,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 14,
    minHeight: layout.minTouchTarget,
  },
  headerTitle: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
  },
  headerHeartBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedCheckBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
  },
  imageContainer: {
    width: '100%',
    height: 240,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 20,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  areaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  areaBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  recipeTitle: {
    fontSize: 24,
    lineHeight: 30,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.md,
  },
  tagPill: {
    borderWidth: 1,
    borderRadius: layout.borderRadiusPill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  tagPillText: {
    fontSize: 11,
    fontWeight: '500',
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
  },
  ingredientsCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.sm,
  },
  ingredientName: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
  },
  ingredientMeasure: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  instructionsCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
  },
  instructionsText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 23,
  },
  linksRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  linkButton: {
    flex: 1,
    flexDirection: 'row',
    minHeight: layout.minTouchTarget,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  linkButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
