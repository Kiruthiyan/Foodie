import { useCallback, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleFavouriteRecipe } from './favouritesSlice';
import { FavouriteRecipe } from './favouritesStorage';
import { useSnackbar } from '../../components/Snackbar';
import { haptics } from '../../utils/haptics';

export interface FavouriteInput {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory?: string;
  strArea?: string;
}

export interface FavouriteFeedback {
  message: string;
  icon: 'heart' | 'trash-2';
  actionLabel?: string;
}

/** Pure helper: which feedback to show after a toggle. */
export function getFavouriteFeedback(wasSaved: boolean): FavouriteFeedback {
  return wasSaved
    ? { message: 'Removed from favourites', icon: 'trash-2', actionLabel: 'Undo' }
    : { message: 'Added to favourites', icon: 'heart' };
}

/**
 * Single entry point for adding/removing favourites with haptics, snackbar and Undo.
 * Used by Home, Search, Favourites and Recipe Details so behaviour stays consistent.
 */
export function useFavouriteActions() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const items = useAppSelector((state) => state.favourites.items);
  const snackbar = useSnackbar();

  const itemsRef = useRef<FavouriteRecipe[]>(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const toggle = useCallback(
    (recipe: FavouriteInput) => {
      if (!userId) return;
      const existing = itemsRef.current.find((i) => i.idMeal === recipe.idMeal);
      const feedback = getFavouriteFeedback(!!existing);
      const snapshot: FavouriteInput = existing ?? recipe;

      dispatch(toggleFavouriteRecipe({ recipe, userId }));
      haptics.light();
      snackbar.show({
        message: feedback.message,
        icon: feedback.icon,
        actionLabel: feedback.actionLabel,
        onAction: existing
          ? () => {
              // Skip if the recipe was already re-added in the meantime.
              if (itemsRef.current.some((i) => i.idMeal === snapshot.idMeal)) return;
              dispatch(toggleFavouriteRecipe({ recipe: snapshot, userId }));
            }
          : undefined,
      });
    },
    [dispatch, userId, snackbar]
  );

  return { toggle };
}
