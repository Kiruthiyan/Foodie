# Foodie 🍳 · Recipe Discovery App

> **IN3210 Mobile Applications Development · Assignment 2: Build Your Own Discovery App**  
> **Student Index**: `234110`  
> **Repository**: [https://github.com/Kiruthiyan/Foodie](https://github.com/Kiruthiyan/Foodie)  
> **Domain**: Food & Recipes (TheMealDB API)  
> **Assigned Twist**: Smart Search (Debounced query + Category chips + Synchronized multi-criteria filtering)  
> **Deadline**: 13 December 2026 at 11:59 PM Sri Lanka time  

---

## 📱 Project Overview

**Foodie** is a mobile recipe discovery application built with **React Native**, **Expo**, **TypeScript**, and **Redux Toolkit (with RTK Query)**. It connects food enthusiasts with thousands of recipes from **TheMealDB**, providing real-time debounced search, synchronized category filtering, detailed ingredient measurements, step-by-step cooking instructions, and per-user persistent favourites.

The app uses **DummyJSON** for user authentication, storing session tokens exclusively in encrypted **Expo SecureStore**, while user favourites are persisted independently per account via **AsyncStorage**.

---

## 📸 Screenshots

Captured from the running app after the final UI/UX pass.

| Login | Sign Up | Home |
| :---: | :---: | :---: |
| ![Login](assets/screenshots/login.jpeg) | ![Sign Up](assets/screenshots/signup.jpeg) | ![Home](assets/screenshots/home.jpeg) |

| Smart Search | Favourites | Profile |
| :---: | :---: | :---: |
| ![Smart Search](assets/screenshots/smart_search.jpeg) | ![Favourites](assets/screenshots/favourites.jpeg) | ![Profile](assets/screenshots/profile.jpeg) |

**Dark Mode** (persistent, toggled from Profile)

| Login | Sign Up | Home | Favourites |
| :---: | :---: | :---: | :---: |
| ![Login dark](assets/screenshots/login_dark.jpeg) | ![Sign Up dark](assets/screenshots/signup_dark.jpeg) | ![Home dark](assets/screenshots/home_dark.jpeg) | ![Favourites dark](assets/screenshots/favourites_dark.jpeg) |

---: | :---: | :---: |
| ![Login Screen](assets/screenshots/login.png) | ![Home Feed](assets/screenshots/home.png) | ![Recipe Details](assets/screenshots/details.png) |
| *Branded header, validation & demo accounts* | *Personalized greeting & categories* | *Independent fetch, ingredients & instructions* |

| 4. Smart Search (Twist) | 5. Persistent Favourites |
| :---: | :---: |
| ![Smart Search](assets/screenshots/smart_search.png) | ![Favourites Screen](assets/screenshots/favourites.png) |
| *Debounced search combined with category filter* | *Per-user saved recipes with removal* |

- **Dark Mode Screenshot**: *Pending device/emulator capture* (Persistent Dark Mode is implemented and toggled from the Profile screen).

*(Note: the captures in `assets/screenshots/` were taken before the final UI/UX refinement pass (dedicated Login/Sign Up screens, charcoal dark theme, snackbar feedback). They must be re-captured on a device/emulator before submission; none were regenerated automatically).*

---

## 🔑 Reviewer Demo Login Instructions

Authentication is powered by the **DummyJSON Auth API** (`https://dummyjson.com/auth/login`).

### Supported Demo Accounts:
| Username | Password | User Name | Role |
| :--- | :--- | :--- | :--- |
| **`emilys`** | **`emilyspass`** | Emily Johnson | Standard Foodie User (Default) |
| **`michaelw`** | **`michaelwpass`** | Michael Williams | Multi-user persistence test account |

> **⚠️ Simulated Registration Notice**:  
> Registration triggers `POST https://dummyjson.com/users/add`. DummyJSON responds with mock account details (e.g. ID 209) but does **not** persist new accounts, so a newly registered user cannot sign in afterwards. After a successful request the user is returned to Sign In with a truthful message asking them to use a demo account. No local password store or fake login is used.

**Login hero photo**: "Spaghetti with a minimalist heirloom tomato and basil sauce" by naotakem, licensed [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Spaghetti_with_a_minimalist_heirloom_tomato_and_basil_sauce.jpg); bundled locally as `assets/hero_pasta.jpg`.

---

## 🚀 Setup & Execution

### Prerequisites
- Node.js (v18.x or later; verified on v24.14.0)
- npm or yarn

### Installation
```bash
# Clone and navigate to project root
cd e:/Foodie

# Install exactly the locked dependencies (use `npm ci` for a reproducible install)
npm ci
```

> **Install note**: a plain resolution reports peer-dependency `ERESOLVE` conflicts that come from the Expo/React Native toolchain itself (`react-native@0.88` optionally wants `@types/react@^19.2`, `jest-expo` pulls a `jest-watch-typeahead` that wants Jest 30 while the project uses Jest 29). They are not runtime issues, and fixing them would mean unrelated upgrades. The committed `.npmrc` sets `legacy-peer-deps=true`, so `npm ci` / `npm install` work as-is. `npm ci` from a clean checkout of the lockfile was verified to install and type-check.

### Running the App
```bash
# Start the Expo development server
npx expo start

# Run on Android emulator / device
npx expo start --android

# Run on iOS simulator
npx expo start --ios

# Run in Web browser
npx expo start --web
```

### Running Verification & Tests
```bash
# Run automated Jest test suite (69 unit tests across 7 suites)
npm test

# Run TypeScript compilation check
npm run typecheck

# Run ESLint check
npm run lint
```

---

## 🏗️ Architecture & Folder Structure

Foodie follows a **feature-based folder structure** that strictly decouples UI components, business logic, network APIs, and persistent storage:

```
Foodie/
├── __tests__/                      # Jest automated test suites
│   ├── validation.test.ts          # Auth form input validation rules
│   ├── favourites.test.ts          # Redux slice & per-user AsyncStorage tests
│   ├── smartSearch.test.ts         # Smart Search combined filtering & edge cases
│   ├── recipeDetails.test.ts       # MealDB ingredient parsing & formatting tests
│   └── uxRegression.test.ts        # Auth validation/errors, carousel loop, favourite Undo, theme contrast
├── assets/                         # Icons, splash screens, and screenshots
├── src/
│   ├── api/
│   │   └── mealDbApi.ts            # RTK Query API endpoints (TheMealDB)
│   ├── components/                 # Reusable atomic UI components
│   │   ├── FoodieHeader.tsx        # Branded logo, title & profile avatar
│   │   ├── RecipeCard.tsx          # Equal-height grid card + compact horizontal card
│   │   ├── FeaturedCarousel.tsx    # Looping auto-advance carousel, real linear gradient
│   │   ├── FavouriteButton.tsx     # Filled/outlined heart with pop animation
│   │   ├── Snackbar.tsx            # Single centralized snackbar (Undo support)
│   │   ├── CategoryChips.tsx       # Horizontal category selector with 'All'
│   │   ├── SearchBar.tsx           # Debounced input with clear action
│   │   └── States.tsx              # Loading, Error (Retry), and Empty states
│   ├── features/
│   │   ├── auth/                   # Authentication feature
│   │   │   ├── authService.ts      # DummyJSON HTTP client
│   │   │   ├── authSlice.ts        # Redux auth state & thunks
│   │   │   ├── authStorage.ts      # Expo SecureStore token persistence
│   │   │   ├── LoginScreen.tsx     # Sign In with validation & expandable demo accounts
│   │   │   ├── SignUpScreen.tsx    # Registration with compact demo-mode note
│   │   │   └── components/         # AuthScreenLayout (hero + sheet), AuthField
│   │   ├── favourites/             # Favourites feature
│   │   │   ├── favouritesSlice.ts  # Redux favourites state & sync
│   │   │   ├── favouritesStorage.ts# Per-user AsyncStorage persistence
│   │   │   ├── useFavouriteActions.ts # Toggle + haptic + snackbar + Undo (all screens)
│   │   │   └── FavouritesScreen.tsx# Saved recipe collection & removal
│   │   ├── profile/                # Profile & settings
│   │   │   └── ProfileScreen.tsx   # User details, session info, and logout
│   │   ├── recipes/                # Recipe discovery & details
│   │   │   ├── HomeScreen.tsx      # Main feed, categories, and pull-to-refresh
│   │   │   └── RecipeDetailsScreen.tsx # Independent ID fetch, ingredients & steps
│   │   └── search/                 # Smart Search feature (Twist)
│   │       └── SearchScreen.tsx    # Debounced search & combined filtering
│   ├── navigation/
│   │   ├── types.ts                # TypeScript strict route params
│   │   ├── AuthNavigator.tsx       # Login & Sign Up stack
│   │   ├── MainTabNavigator.tsx    # Bottom tabs: Home, Search, Favourites, Profile
│   │   └── RootNavigator.tsx       # Session-gated Root Navigator
│   ├── theme/                      # Design tokens (colors, spacing, typography)
│   │   ├── colors.ts               # Light (tomato/basil) and neutral charcoal dark palettes
│   │   ├── spacing.ts              # Spacing units & touch targets (>=48dp)
│   │   └── typography.ts           # Clean font scale & weights
│   └── utils/
│       ├── debounce.ts             # Custom useDebounce hook (350ms delay)
│       └── validation.ts           # Pure validation functions
├── App.tsx                         # Provider root (Redux + SafeArea)
├── app.json                        # Expo configuration
├── jest.config.js                  # Jest configuration
└── package.json
```

---

## ⚡ Why RTK Query for State Management?

For asynchronous recipe discovery, **Redux Toolkit's RTK Query** was selected over Redux Thunks or Redux-Saga for several reasons:

1. **Declarative Cache Management & De-duplication**:  
   RTK Query automatically caches responses from TheMealDB (such as category lists and recipe search results). When a user browses between Home, Search, and Recipe Details, already fetched data is retrieved instantaneously from the cache, preventing redundant API requests and saving mobile bandwidth.
2. **Built-in Request Lifecycle State**:  
   RTK Query automatically provides `data`, `isLoading`, `isFetching`, `isError`, and `refetch` properties out-of-the-box, eliminating dozens of lines of repetitive boilerplate reducers for request tracking.
3. **Optimistic Updates and Synchronization**:  
   By combining RTK Query with Redux slices (`favouritesSlice`), local user state (favourite heart statuses) remains strictly synchronized across every screen in real-time.

---

## 💡 Key Decisions

> **[FOR USER REVIEW - EXPLAIN IN YOUR OWN WORDS DURING ORAL PRESENTATION/DEMO]**

### Decision 1: Smart Search Architecture (Debouncing + Intersected Filtering)
- **Problem**: Calling TheMealDB API on every keystroke causes rate limiting, UI jitter, and out-of-order response race conditions. Furthermore, TheMealDB does not provide an endpoint that simultaneously accepts both a category filter and a text query.
- **Solution**: Implemented a custom `useDebounce` hook with a 350ms delay for user text inputs. When a category filter is active (e.g., "Chicken"), the app queries the category dataset and intersects it in-memory with the debounced query using `useMemo`. When "All" is active, it invokes the name search endpoint. If no dishes match the combined query and category, a dedicated empty state displays with a one-tap "Clear filters" action.

### Decision 2: Isolated Per-User Favourites Storage with Redux Synchronization
- **Problem**: Favourites must persist across app relaunches, must not duplicate, and should never bleed between different user accounts on shared devices.
- **Solution**: Developed `favouritesStorage.ts` utilizing dynamic storage keys: `foodie_favourites_${userId}`. When a user signs in, their specific saved items are loaded into the Redux `favouritesSlice`. When toggling a favourite on Home or Recipe Details, the reducer deduplicates by `idMeal` and persists asynchronously only after initialization. On logout, the in-memory favourites state is cleared, ensuring complete data privacy.

### Decision 3: Resolving Bottom Navigation Responsiveness & Touch Targets
- **Problem**: Bottom tabs on mobile apps often suffer from missed taps caused by improper safe-area inset calculations, overlapping views, or small hit boxes.
- **Solution**: Implemented `@react-navigation/bottom-tabs` with explicit `useSafeAreaInsets` dynamic padding (`Math.max(insets.bottom, 8)`). All tab buttons, heart toggles, and filter chips are constrained to meet the minimum touch target standard of **48 dp on Android** and **44 pt on iOS**, complemented by `hitSlop` cushions for effortless single-hand thumb navigation.

### Decision 4: One Favourite Pipeline with Haptics, Snackbar and Undo
- **Problem**: Home, Search, Details and Favourites each dispatched the favourite toggle separately, so feedback (and the old Favourites-only Undo banner) was inconsistent.
- **Solution**: A single `useFavouriteActions` hook performs the toggle, one light haptic, and shows one centralized snackbar. Removal offers Undo, which re-toggles a snapshot of the removed recipe (skipped if it was already re-added). A new snackbar replaces the previous one, so a stale Undo can never fire.

### Decision 5: Seamless Carousel Loop with Cloned Edge Slides
- **Problem**: Wrapping from the last slide back to the first via a reverse scroll caused a visible rewind, and the old gradient was built from stacked strips that left visible lines.
- **Solution**: The list renders `[last, ...items, first]`; after a scroll settles on a clone it jumps (without animation) to the real slide. The scrim is now one `expo-linear-gradient`. Timers and listeners are cleaned up on blur, background, pause, drag and unmount. Slide animation duration is the native scroll animation's, not a custom 350–450 ms timing.

---

## 🎬 3-Minute Narrated Demo Outline

### Part 1: App Flow & Features (~1 Minute)
- **0:00 - 0:20 | Login & Session**: Launch app, showcase splash, enter demo credentials (`emilys` / `emilyspass`) or tap demo chip. Show successful sign-in leading to Home with personalized greeting "Hello, Emily 👋".
- **0:20 - 0:35 | Recipe Discovery & Details**: Scroll through TheMealDB recipe cards on Home. Tap "Teriyaki Chicken Casserole" to navigate to Recipe Details (passing only `recipeId`). Highlight independent fetch, ingredients table with measurements, and step-by-step instructions.
- **0:35 - 0:45 | Favourites & Restart Persistence**: Tap the floating heart button on the recipe photo. Navigate to the Favourites tab to verify the recipe appears. Explain that closing and relaunching the app preserves the saved recipe via AsyncStorage and restores the session via SecureStore.
- **0:45 - 1:00 | Smart Search (Twist)**: Open the Search tab. Type "chicken", observe that requests are debounced, select the "Chicken" category chip, demonstrate combined results, test a no-match query ("burger" in "Chicken") showing "No recipes found", and tap "Clear filters".

### Part 2: Code Walkthrough & Technical Architecture (~2 Minutes)
- **1:00 - 1:25 | Navigation & Auth Architecture**: Walk through `src/navigation/RootNavigator.tsx` and `MainTabNavigator.tsx`, explaining route typing in `types.ts`, the separate auth stack, and token storage in `expo-secure-store`.
- **1:25 - 1:45 | State Management & RTK Query**: Open `src/api/mealDbApi.ts` and `src/store/index.ts`. Explain why RTK Query was chosen (caching, query deduplication, auto lifecycle states) and show the endpoint definitions.
- **1:45 - 2:05 | Smart Search Deep-Dive**: Open `src/features/search/SearchScreen.tsx` and `src/utils/debounce.ts`. Walk through the 350ms debounce hook, category chip handling, and the `useMemo` combined filter algorithm preventing race conditions.
- **2:05 - 2:30 | Persistence & Test Suite**: Show `src/features/favourites/favouritesStorage.ts` highlighting per-user storage isolation (`foodie_favourites_${userId}`). Open terminal and run `npm test` demonstrating the 27 passing tests across 4 test suites.

---

## 🧪 Verification & Rubric Checklist

| Criteria | Max Marks | Status | Implementation Details |
| :--- | :---: | :---: | :--- |
| **Authentication & Validation** | 15 | ✅ Completed | DummyJSON integration, field errors, SecureStore token storage, session restore, logout |
| **Navigation** | 10 | ✅ Completed | Separate auth flow, typed route params, bottom tabs (Home, Search, Favourites, Profile), stack to Details |
| **API Integration & Display** | 15 | ✅ Completed | Real TheMealDB data, recipe cards, independent Details fetch by ID, loading/error/empty states |
| **State Management & Persistence**| 15 | ✅ Completed | Redux Toolkit + RTK Query, per-user AsyncStorage persistence, cross-screen synchronization |
| **Twist Feature: Smart Search** | 10 | ✅ Completed | Debounced input (350ms), category chips with 'All', multi-criteria filtering, empty states |
| **UI/UX & Responsiveness** | 10 | ✅ Completed | Warm cream / dark espresso surfaces, tomato red & basil green, Feather icons, >=48dp touch targets |
| **Code Quality & Testing** | 15 | ✅ Completed | Strict TypeScript, feature-based folders, ESLint passing (0 errors), 69 Jest tests across 7 suites |
| **Git History & Documentation** | 5 | ✅ Completed | Feature-based commits, comprehensive README.md, Key Decisions, AI_USAGE.md |
| **Demo Video** | 5 | ⏳ Manual | 3-minute demo script ready; requires screen recording on device/emulator |
| **Bonus: Persistent Dark Mode** | 5 | ✅ Completed | Profile toggle, `ThemeProvider`, React Navigation theme sync, `AsyncStorage` persistence |

---

## 👤 Author
- **Name**: Kiruthiyan Theivendrarasa
- **Index Number**: `234110`
- **Institution**: University of Moratuwa, Faculty of Information Technology
- **Course**: IN3210 Mobile Applications Development
