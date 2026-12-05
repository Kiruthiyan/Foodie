# AI Usage Statement - Foodie

Course: IN3210 Mobile Applications Development, Assignment 2
Student index: 234110

AI tools were used heavily in this project. This document explains what I did myself, what the AI did, and the corrections I asked for or that the AI found.

## 1. My contribution

- I studied the assignment document and the lecture material and worked out what the app had to include for my index (Food & Recipes domain, Smart Search twist, dark mode bonus).
- I defined the features and chose the design direction: the Tomato Red and Basil Green colours, a neutral dark theme, a featured carousel, a two-column grid, and the Login, Sign Up and Profile layouts.
- I wrote detailed instructions for each round of work and told the AI what to change.
- I reviewed the running app, found UI/UX problems and asked for corrections (listed in section 4).
- I tested the app manually on an Android phone, took the screenshots and recorded the demo video.

## 2. AI assistance

Tools: Google Gemini / Antigravity assistant for the first build, and Claude Code for the later refinement and documentation.

The AI wrote most of the code from my instructions, including:

- Project setup, Redux Toolkit and RTK Query endpoints, navigation and typed route params.
- Authentication, SecureStore session handling, favourites storage and the Smart Search logic.
- The UI refinement: theme tokens, Login and Sign Up screens, carousel, recipe cards, snackbar, haptics and Profile.
- Debugging, running the type check, lint and Jest, and writing the Jest tests.
- Drafting this README and this statement.

I did not write every line of code by hand, and I did not independently re-check every automated result.

## 3. Corrections from earlier development

These are recorded in the repository history and earlier versions of this file.

- **Jest and immer:** `npm test` failed with `SyntaxError: Unexpected token 'export'` from `immer`. The fix was a `moduleNameMapper` entry in `jest.config.js` that points `immer` to its CommonJS build.
- **Favourites shared between users:** the first storage helper used one fixed key, so a second user on the same phone would see the first user's favourites. It was changed to a key per user ID, and the in-memory list is cleared on logout.
- **Search by name and category together:** the first version assumed TheMealDB accepts both in one request, which it does not. Smart Search now loads the category list and filters the name on the device.

## 4. Corrections based on my feedback (final refinement)

| Area | Original issue | My feedback | Solution | Why it was needed |
| :--- | :--- | :--- | :--- | :--- |
| Dark mode colours | The dark theme was brownish and the red accent looked pale. | I asked for a neutral charcoal theme with specific colours and for contrast to be checked. | New palette (background #121212, cards #1E1E1E, accent #FF5252, green #81C784). A Jest test checks contrast of key text and button colours in both themes. | Brown tones looked dated and low contrast hurts readability. |
| Carousel image lines | Thin horizontal lines were visible across the carousel image. | I pointed out the lines and asked for a smooth gradient. | The overlay made of stacked strips was replaced by one `expo-linear-gradient`. | The strips left visible seams on the food photo. |
| Login and Sign Up | One screen with a Sign In / Sign Up switch, empty space at the bottom, cramped top, and a large technical warning. | I asked for separate professional screens with a food photo, a better layout and a shorter, honest message. | Two screens sharing one layout. The photo area grows to fill spare height. The registration note is now one line on the Login screen after sign up. I later asked for the note on the Sign Up screen to be removed. | The layout looked unfinished on tall phones, and the warning was too heavy. |
| Favourite snackbar and haptics | Favourite feedback differed per screen and there was no consistent Undo. | I asked for one consistent snackbar with Undo and light haptics only on deliberate actions. | One `useFavouriteActions` hook gives a haptic, a snackbar and Undo for all screens. | Users need the same clear feedback everywhere. |
| Recipe card heights | Cards in the grid had different heights because of long category names and wrapped text. | I asked for equal-height cards. | Fixed-height text area, a single "Category - Cuisine" line and a consistent image ratio. | Uneven rows looked messy. |

## 5. Issues found and fixed by the AI

These were not raised by me. The AI found them while working or checking its own output.

- The earlier login photo was a carbonara dish, which does not match the tomato theme. It was replaced with a tomato and basil pasta photo (credited in the README).
- A drag on the carousel that ended without momentum left a flag set, so a later automatic slide change could trigger the swipe haptic. The flag is now cleared for every programmatic scroll.
- The snackbar used a fixed offset, so it floated too high on the Recipe Details screen, which has no tab bar. The tab navigator now tells the snackbar the tab bar height.
- `npm ci` failed with peer dependency errors. A project `.npmrc` with `legacy-peer-deps=true` was added after checking that a clean install and type check work.
- The README had out-of-date test counts, a leftover screenshot table and an old demo outline. These were corrected.

## 6. Student declaration

I used AI tools to build this project and I have been open about how. I defined the requirements, directed and reviewed the work, tested the app on an Android device and recorded the demo. I read and understood the main parts of the code well enough to explain them in the demo, but I did not write every line myself and I did not personally verify every automated test result. The type check, lint, 69 Jest tests and Android bundle export were run by the AI tooling, and I ran the app on my own phone.
