import { configureStore } from '@reduxjs/toolkit';
import favouritesReducer, {
  toggleFavouriteRecipe,
} from '../src/features/favourites/favouritesSlice';
import { getFavouriteFeedback } from '../src/features/favourites/useFavouriteActions';
import {
  buildLoopedItems,
  getLoopJumpPosition,
  loopPositionToIndex,
} from '../src/components/carouselUtils';
import { formatRecipeMeta } from '../src/components/RecipeCard';
import { getInitials } from '../src/features/profile/ProfileScreen';
import { authService } from '../src/features/auth/authService';
import { validateLoginForm, validateRegisterForm } from '../src/utils/validation';
import { lightColors, darkColors, ThemeColors } from '../src/theme';

describe('Login and registration form validation', () => {
  it('reports every missing login field', () => {
    const errors = validateLoginForm({ username: '  ', password: '' });
    expect(errors.username).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it('accepts a valid login form', () => {
    expect(validateLoginForm({ username: 'emilys', password: 'emilyspass' })).toEqual({});
  });

  it('validates all registration fields including email format', () => {
    const errors = validateRegisterForm({
      firstName: '',
      lastName: 'D',
      username: 'jo',
      email: 'not-an-email',
      password: '12',
    });
    expect(Object.keys(errors).sort()).toEqual(
      ['email', 'firstName', 'lastName', 'password', 'username'].sort()
    );
  });

  it('accepts a valid registration form', () => {
    expect(
      validateRegisterForm({
        firstName: 'Jane',
        lastName: 'Doe',
        username: 'janedoe',
        email: 'jane@example.com',
        password: 'secret1',
      })
    ).toEqual({});
  });
});

describe('Auth service error handling', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('turns network failures into a friendly message', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    await expect(authService.login('emilys', 'emilyspass')).rejects.toThrow(/Unable to reach/);
  });

  it('surfaces API errors for invalid credentials', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Invalid credentials' }),
    });
    await expect(authService.login('emilys', 'wrong')).rejects.toThrow('Invalid credentials');
  });

  it('submits registration to the simulated DummyJSON endpoint', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 209, firstName: 'Jane', lastName: 'Doe', username: 'jd', email: 'j@d.io' }),
    });
    global.fetch = fetchMock;
    const result = await authService.register({
      firstName: 'Jane',
      lastName: 'Doe',
      username: 'jd',
      email: 'j@d.io',
      password: 'secret1',
    });
    expect(fetchMock.mock.calls[0][0]).toBe('https://dummyjson.com/users/add');
    expect(result.username).toBe('jd');
  });
});

describe('Carousel seamless loop helpers', () => {
  it('clones the edge slides around the real items', () => {
    expect(buildLoopedItems(['a', 'b', 'c'])).toEqual(['c', 'a', 'b', 'c', 'a']);
    expect(buildLoopedItems(['a'])).toEqual(['a']);
  });

  it('jumps off cloned edges without animation and maps positions to indexes', () => {
    expect(getLoopJumpPosition(4, 3)).toBe(1); // clone of first -> real first
    expect(getLoopJumpPosition(0, 3)).toBe(3); // clone of last -> real last
    expect(getLoopJumpPosition(2, 3)).toBeNull();
    expect(loopPositionToIndex(1, 3)).toBe(0);
    expect(loopPositionToIndex(3, 3)).toBe(2);
    expect(loopPositionToIndex(4, 3)).toBe(0);
    expect(loopPositionToIndex(0, 3)).toBe(2);
  });
});

describe('Favourite feedback and Undo', () => {
  const recipe = {
    idMeal: '1',
    strMeal: 'Pasta',
    strMealThumb: 'https://example.com/p.jpg',
    strCategory: 'Pasta',
    strArea: 'Italian',
  };
  const makeStore = () => configureStore({ reducer: { favourites: favouritesReducer } });

  it('chooses the right snackbar copy and only offers Undo on removal', () => {
    expect(getFavouriteFeedback(false)).toMatchObject({ message: 'Added to favourites' });
    expect(getFavouriteFeedback(false).actionLabel).toBeUndefined();
    expect(getFavouriteFeedback(true)).toMatchObject({
      message: 'Removed from favourites',
      actionLabel: 'Undo',
    });
  });

  it('restores the removed recipe when Undo re-toggles it', async () => {
    const store = makeStore();
    await store.dispatch(toggleFavouriteRecipe({ recipe, userId: 1 }));
    await store.dispatch(toggleFavouriteRecipe({ recipe, userId: 1 })); // remove
    expect(store.getState().favourites.items).toHaveLength(0);
    await store.dispatch(toggleFavouriteRecipe({ recipe, userId: 1 })); // undo
    expect(store.getState().favourites.items.map((i) => i.idMeal)).toEqual(['1']);
  });
});

describe('Recipe card and profile helpers', () => {
  it('formats metadata and tolerates missing values', () => {
    expect(formatRecipeMeta('Miscellaneous', 'British')).toBe('Miscellaneous · British');
    expect(formatRecipeMeta(undefined, 'British')).toBe('British');
    expect(formatRecipeMeta(undefined, undefined)).toBe('');
  });

  it('builds initials with a fallback', () => {
    expect(getInitials('emily', 'Johnson')).toBe('EJ');
    expect(getInitials(undefined, undefined)).toBe('F');
  });
});

describe('Theme palette contrast', () => {
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a: string, b: string) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  const check = (name: string, c: ThemeColors) => {
    const pairs: [string, string, string][] = [
      ['text on background', c.textPrimary, c.background],
      ['text on surface', c.textPrimary, c.surface],
      ['secondary on background', c.textSecondary, c.background],
      ['secondary on surface', c.textSecondary, c.surface],
      ['onPrimary on primary', c.onPrimary, c.primary],
      ['primary on background', c.primary, c.background],
      ['green on surface', c.accentGreen, c.surface],
      ['error on surface', c.error, c.surface],
    ];
    pairs.forEach(([label, fg, bg]) => {
      it(`${name}: ${label} meets WCAG AA (4.5:1)`, () => {
        expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
      });
    });
  };

  check('light', lightColors);
  check('dark', darkColors);

  it('uses the specified neutral charcoal dark palette', () => {
    expect(darkColors.background).toBe('#121212');
    expect(darkColors.surface).toBe('#1E1E1E');
    expect(darkColors.primary).toBe('#FF5252');
    expect(lightColors.primary).toBe('#D32F2F');
  });
});
