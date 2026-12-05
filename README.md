# Foodie - Recipe Discovery App

IN3210 Mobile Applications Development, Assignment 2: Build Your Own Discovery App

| | |
| :--- | :--- |
| Student | Kiruthiyan Theivendrarasa, index 234110 |
| Repository | https://github.com/Kiruthiyan/Foodie |
| Demo video | [Google Drive folder](https://drive.google.com/drive/folders/1gAExyPQBdS4X7qtlYk1sCCMjw16puZvL?usp=sharing) |
| Domain | Food & Recipes (TheMealDB) |
| Twist | Smart Search (debounced search plus category filter chips) |
| Bonus | Dark mode toggle that is remembered after restart |

## Project Overview

Foodie is a recipe discovery app built with React Native (Expo) and TypeScript. Users sign in, browse recipes from TheMealDB, open a recipe to see its ingredients and instructions, and save favourites. Favourites are saved separately for each user and are still there after the app is restarted.

Authentication uses DummyJSON. The login token is kept in Expo SecureStore, never in AsyncStorage.

## Features

- Login and Sign Up screens with inline validation, password show/hide and a loading state.
- Real DummyJSON login, with the session restored on restart and cleared on logout.
- Home screen with a greeting, category chips, a featured carousel (up to five recipes, auto-advances every five seconds, can be paused) and a two-column recipe grid.
- Smart Search with a 350ms debounce, category chips, result count, empty state, retry and a reset button.
- Recipe Details screen that receives only the recipe ID and fetches its own data (image, category, cuisine, ingredients, instructions).
- Favourites that can be added or removed from Home, Search, Details and the Favourites tab. A snackbar confirms each change and removal has an Undo action.
- Profile screen with name, username, email, saved recipe count, dark mode switch and sign out.
- Dark mode that is saved and restored after restart.
- Light haptic feedback on intentional actions only (tab change, category change, opening a recipe, favourite toggle).

## Screenshots

The floating gear icon in some screenshots is a device overlay, not part of Foodie.

| Login | Sign Up | Home |
| :---: | :---: | :---: |
| ![Login](assets/screenshots/login.jpeg) | ![Sign Up](assets/screenshots/signup.jpeg) | ![Home](assets/screenshots/home.jpeg) |

| Recipe Details | Smart Search | Favourites | Profile |
| :---: | :---: | :---: | :---: |
| ![Recipe Details](assets/screenshots/details.jpeg) | ![Smart Search](assets/screenshots/smart_search.jpeg) | ![Favourites](assets/screenshots/favourites.jpeg) | ![Profile](assets/screenshots/profile.jpeg) |

Dark mode:

| Login | Sign Up | Home | Favourites |
| :---: | :---: | :---: | :---: |
| ![Login dark](assets/screenshots/login_dark.jpeg) | ![Sign Up dark](assets/screenshots/signup_dark.jpeg) | ![Home dark](assets/screenshots/home_dark.jpeg) | ![Favourites dark](assets/screenshots/favourites_dark.jpeg) |

## Demo Accounts

| Username | Password | Name |
| :--- | :--- | :--- |
| `emilys` | `emilyspass` | Emily Johnson |
| `michaelw` | `michaelwpass` | Michael Williams |

On the Login screen, open "Demo accounts" to fill these in.

### Registration limitation

Sign Up sends a real request to `POST https://dummyjson.com/users/add`. DummyJSON only simulates registration: it replies with a mock user but does not save the account. So a newly registered user cannot sign in afterwards. After a successful request the app returns to Login and shows a message asking the user to use a demo account. I did not add a local password store or a fake login to hide this.

## Technologies

| Area | Library |
| :--- | :--- |
| App framework | React Native 0.88 with Expo SDK 58, TypeScript |
| Navigation | React Navigation (native stack and bottom tabs) |
| State and async | Redux Toolkit and RTK Query |
| Secure token storage | expo-secure-store |
| Favourites and theme storage | @react-native-async-storage/async-storage |
| Icons | Feather (@expo/vector-icons) |
| Gradient and haptics | expo-linear-gradient, expo-haptics |
| Testing and linting | Jest (jest-expo), ESLint with typescript-eslint |

Login photo: "Spaghetti with a minimalist heirloom tomato and basil sauce" by naotakem, licensed [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Spaghetti_with_a_minimalist_heirloom_tomato_and_basil_sauce.jpg). It is bundled locally as `assets/hero_pasta.jpg`.

## Setup

Requirements: Node.js 18 or later and npm.

```bash
git clone https://github.com/Kiruthiyan/Foodie.git
cd Foodie
npm ci
npx expo start
```

Press `a` for an Android emulator, or scan the QR code with Expo Go on a phone.

The project includes an `.npmrc` with `legacy-peer-deps=true`. Without it, npm reports peer dependency conflicts that come from the Expo and React Native packages themselves (for example `react-native@0.88` expects a newer `@types/react`, and `jest-expo` pulls a package that expects Jest 30). Fixing them would need unrelated upgrades, so I kept the setting. `npm ci` from a clean copy of the lockfile installs and type-checks correctly.

## Architecture

The code is split by feature. API calls, state and screens are kept in separate files.

```
src/
  api/          mealDbApi.ts (RTK Query endpoints for TheMealDB)
  components/   shared UI: RecipeCard, FeaturedCarousel, FavouriteButton, Snackbar,
                CategoryChips, SearchBar, PrimaryButton, States (loading, error, empty)
  features/
    auth/       authService, authSlice, authStorage (SecureStore), Login and Sign Up screens
    favourites/ favouritesSlice, favouritesStorage (per-user AsyncStorage), useFavouriteActions
    profile/    ProfileScreen
    recipes/    HomeScreen, RecipeDetailsScreen
    search/     SearchScreen
  navigation/   typed route params, auth stack, bottom tabs, root navigator
  store/        Redux store and typed hooks
  theme/        colours (light and dark), spacing, typography, ThemeContext
  utils/        debounce, validation, haptics, useReducedMotion
__tests__/      Jest test suites
```

Navigation: `RootNavigator` shows the auth stack (Login, Sign Up) when there is no session, and otherwise the main tabs (Home, Search, Favourites, Profile) with a Recipe Details screen on top. Route params are typed in `navigation/types.ts`, and Details receives only `recipeId`.

## State Management

I used Redux Toolkit with RTK Query. TheMealDB data (categories, search results, category lists, recipe details) comes through RTK Query, which gives caching, `isLoading`, `isError` and `refetch` for free. This avoids writing a loading and error reducer for each request, and it means going back to a screen does not call the API again. Auth and favourites are small pieces of local state, so they use normal Redux Toolkit slices with async thunks.

## Smart Search

The Search screen keeps the raw text in state and passes it through `useDebounce` with a 350ms delay, so the API is not called on every key press. TheMealDB cannot filter by name and category in one request, so:

- With category "All", the debounced text calls the name search endpoint (`search.php?s=`).
- With a category selected, the app loads that category (`filter.php?c=`) and filters the list by name on the device.

The screen shows the result count, an "Updating" indicator while waiting, an empty state when nothing matches, an error state with Retry, and a Reset button that clears both the text and the category.

## Key Decisions

1. **RTK Query for API data.** I chose it over plain thunks because the recipe screens all need loading, error and caching behaviour. RTK Query handles this once, so my screens stayed short and I did not repeat request-tracking code. I still used slices and thunks for login and favourites because those are not simple fetch-and-cache data.
2. **Favourites stored per user.** I save favourites under a key that includes the user ID (`foodie_favourites_<id>`). I did this so that if two people sign in on the same phone, one does not see the other's recipes. The in-memory favourites are also cleared on logout.
3. **One favourite action for every screen.** Home, Search, Details and Favourites all use the same `useFavouriteActions` hook. It toggles the favourite, gives one light haptic and shows one snackbar with Undo. Before this, each screen handled it differently and the feedback was inconsistent.
4. **Smart Search filters on the device when a category is chosen.** Because the API cannot combine name and category, I filter the category list locally. This keeps the search accurate without extra API calls.
5. **Looping carousel with cloned edge slides.** My first version scrolled backwards from the last slide to the first, which looked like a rewind. I now render the last slide before the first and the first after the last, then jump back silently after the scroll ends.

## UI/UX Principles Applied

- **Consistency:** colours, spacing, radii and typography come from one theme folder. All icons are Feather. Recipe cards use one reusable component with two layouts (grid for Home, horizontal for Search and Favourites).
- **Clarity:** clear headings, readable text, validation messages under each field, and plain wording on Login and Sign Up. Text and button colours were checked for at least 4.5:1 contrast in both themes (this is covered by a Jest test).
- **Simplicity:** each screen has one main job. I removed the extra badges, the segmented Sign In / Sign Up control and other clutter.
- **Feedback:** loading indicators, a snackbar when a favourite is added or removed (with Undo), button press animation, and light haptics for deliberate actions only. Nothing vibrates during scrolling, typing or the automatic carousel.
- **Affordance:** buttons, chips and cards look tappable. The selected category is filled and shows a check mark. A saved heart is filled and an unsaved heart is an outline, so state does not depend on colour alone.
- **Accessibility:** touch targets are at least 48dp, controls have accessibility labels and states, text scales with system font size, the carousel can be paused, and the carousel and snackbar animations respect the reduced-motion setting.

## Testing

| Check | Result |
| :--- | :--- |
| `npm test` (Jest) | 69 tests passing across 7 suites |
| `npm run typecheck` (tsc) | No errors |
| `npm run lint` (ESLint) | No errors |
| Android bundle export (`npx expo export --platform android`) | Completed successfully |

The tests cover validation rules, the auth service error handling, the favourites slice and per-user storage, Smart Search filtering, recipe detail parsing, carousel loop and timer helpers, the favourite Undo flow, and theme contrast.

I also ran the app manually on an Android phone and took the screenshots above. I did not test on iOS.

## Limitations

- DummyJSON registration is simulated, so new accounts cannot sign in (see above).
- TheMealDB's category list does not include the cuisine, so some cards in category results show only the category.
- Carousel slide speed uses the native scroll animation, so I did not set an exact duration.
- Tests cover logic and helpers. There are no component tests or end-to-end tests.
- The Android system navigation bar is not themed separately.

## Author

Kiruthiyan Theivendrarasa, index 234110, Faculty of Information Technology, University of Moratuwa. Course: IN3210 Mobile Applications Development.
