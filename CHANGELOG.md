# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Project setup: make `@ts-ignore` a lint error

- **Did:**
  - Created the branch `functional-components_ayaagitay` from `functional-components`.
  - Installed pnpm (the project uses `pnpm-lock.yaml`, so pnpm instead of npm).
  - Checked the starter with Claude Code: Vite, React, TypeScript, Oxlint, Oxfmt, Husky and Vitest + RTL were already set up.
  - Added `"typescript/ban-ts-comment": "error"` to `.oxlintrc.json`. `no-explicit-any` was already an error, but `@ts-ignore` wasn't blocked.
  - Tested the rule: with `// @ts-ignore` in `App.tsx`, `pnpm lint` failed with 1 error; after removing it, 0 errors. `pnpm build` passes.

- **Options considered:** No alternatives compared; the task already forbids `ts-ignore`, and this rule enforces it.

- **Decision & justification:** Make `@ts-ignore` a lint error. It hides TypeScript errors instead of fixing them, and the task gives −20 points for each one. Husky runs lint before every commit, so it can never be committed by accident. And seeing the error lets me fix the bug now while I'm coding. Hiding it doesn't remove the bug, it just means it crashes later in the app, when it's harder to find.

- **Concepts explained:**
  - Oxlint finds code problems; Oxfmt fixes formatting; Husky runs the checks before each commit.
  - `@ts-ignore` hides TypeScript errors on the next line; `any` turns off type checking for a value.
  - pnpm and npm do the same job, but shouldn't be mixed in one project (each has its own lock file).

## 2026-12-13 — Feature 2: where the search form state lives

- **Did:** Added shared types in `src/types.ts`. Built the first part of `SearchBar`, a controlled city input, and showed it in `App`.

- **Options considered:** (A) `SearchBar` owns the city text and units; (B) `App` owns them and passes them down. Compared: who needs the values while typing, how many props are needed, what re-renders on each key press, and whether anything outside the form must control it.

- **Decision & justification:** I choose A because App only needs the city and units after Search is pressed, so SearchBar can keep the typing state itself and pass just one prop (onSearch). That way only the small form re-renders on each key press, not the whole App.

- **Concepts explained:** Components, props vs state, lifting state up, controlled inputs. setCity saves the new text into the city state, which makes React re-render SearchBar, so the input shows the updated value.

## 2026-12-13 — Feature 3: handling old weather requests

- **Did:** Explored the Open-Meteo API and planned what the user sees for each status.
- Planned what the user sees for each status:
  `idle` → "No searches yet.",
  `loading` → loading message,
  `success` → weather,
  `error` → a readable message for "city not found" and for "service problem or no internet".

- **Options considered:** (A) ignore old answers with a flag; (B) abort the old request with `AbortController`. Compared: whether the old request stops, how `catch` handles a cancelled fetch, and what the second request needs.

- **Decision & justification:** I choose B because it actually cancels the old request instead of letting it finish. I'll pass the same signal to both fetches, and in catch I'll check if the request was aborted, so the user doesn't see an error for a search they replaced.

- **Concepts explained:** Race condition: when two requests answer in the wrong order, the page can show the wrong city. An effect's cleanup runs before the next effect and on unmount. An aborted `fetch` throws an `AbortError`, which is not a real error for the user.

## 2026-12-14 — Feature 4: state tool for the saved list

- **Did:** Listed the five ways the saved list can change: add, remove, refetch starts, refetch succeeds, refetch fails.

- **Options considered:** (A) `useState`; (B) `useReducer`. Compared: where to look if a city has the wrong status, how to test the update logic without a component, and how much there is to write and learn.

- **Decision & justification:** Choose `useReducer` because the saved list has five kinds of updates (add, remove, and the fetch lifecycle per item). A reducer keeps all update rules in one pure function that can be tested without React, like `describeWeather`.

- **Concepts explained:** A reducer takes the current state and an action, and returns the new state. Pure means the same input always gives the same output, and nothing outside is changed.

## 2026-12-14 — Feature 4: which temperature units to save

- **Did:** Followed one saved city (12°C / 53.6°F) through search, save, show and refetch for each option.

- **Options considered:** (A) always fetch Celsius and convert when showing; (B) fetch in the chosen units, convert to Celsius when saving and back when showing; (C) save the number as it came and use `units` to know what it means. Compared: whether the name `tempC` is always true, how many conversions are needed, and what Feature 3 asks for.

- **Decision & justification:** Choose B because it fetches in the selected units as Feature 3 asks, and still stores real Celsius so the name `tempC` is always true; the cost is one conversion when saving and one when showing.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 4: what to show when a refetch fails

- **Did:** Added `fetchStarted`, `fetchSucceeded` and `fetchFailed` to the reducer.

- **Options considered:** Keep the old weather or clear it. Compared: what the user sees after a failed refetch, and whether old weather is useful or misleading.

- **Decision & justification:** Keep the old weather when a refetch fails because it's still useful to the user, and `fetchedAt` shows how old it is, so it isn't misleading.

- **Concepts explained:** `map` returns a new array with one changed copy. React compares the old and new array, so changing the old one with `push` may not update the page.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 4: id of a saved city

- **Did:** Planned where each `SavedLocation` field comes from when Save is pressed.

- **Options considered:** (A) a random id from `crypto.randomUUID()`; (B) an id made from the city's data. Compared: what happens when the same city is saved twice, and when it's saved in both metric and imperial.

- **Decision & justification:** Choose B with the units in the id (latitude, longitude, units), because saving the same city twice in the same units shouldn't create a duplicate, but saving it once in metric and once in imperial should be allowed. The reducer skips `added` if that id already exists.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 4: where the saved list code lives

- **Did:** Planned splitting the saved list out of `App`.

- **Options considered:** (A) everything in `App`; (B) one `SavedLocations` component for the whole list; (C) `SavedLocations` for the list and one component per city. Compared: refetching two cities at once, removing a city while it's loading, and how many files and props are needed.

- **Decision & justification:** Choose C because each city gets its own component with its own effect, so London and Paris can load at the same time, and removing a city unmounts its component, so the cleanup aborts its request automatically. The cost is two small files and passing `dispatch` down.

- **Concepts explained:** Hooks can't be called inside a loop, only at the top level of a component. When a component leaves the page (unmounts), its effect's cleanup runs.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 4: how Refetch gets the weather

- **Did:** Planned a separate function in `src/api/weather.ts` that gets the weather by coordinates.

- **Options considered:** (A) call `fetchWeather` again with the saved name; (B) move the weather request into its own function that takes coordinates. Compared: how many requests one refetch makes, whether a name always gives the same place, and how much working code changes.

- **Decision & justification:** Choose B because Refetch should get the weather for exactly the place the user saved, using its stored coordinates, instead of searching the name again and maybe getting a different city with the same name. It also needs one request instead of two, and the change to `weather.ts` is only moving existing lines into a new function.

- **Concepts explained:** Refactoring means changing how the code is organised without changing what it does.

- **Skills used:** /log-decision
-

## 2026-12-14 — Feature 4 and 6: what starts a refetch

- **Did:** Moved the weather request into `fetchCurrentWeather`. Planned the effect for the Refetch button.

- **Options considered:** (A) the effect watches the city's `status` and fetches when it's `loading`; (B) the effect watches a click counter inside the city component. Compared: two fast clicks, closing the page while a city is loading, and how many places say that a city is loading.

- **Decision & justification:** Choose A because the city's status is the single place that says "London is loading": a second fast click doesn't change it, so no duplicate request starts, and after a reload a city saved as `loading` fetches again by itself instead of being stuck.

- **Concepts explained:** An effect runs again only when a value in its dependency list changes.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 5: who owns the saved list

- **Did:** Explored `localStorage` in the browser console. Planned the `useLocalStorage` hook.

- **Options considered:** (A) the hook owns the list, like `useState`, and the reducer runs inside its setter; (B) `useReducer` owns the list, the hook gives the start value, and an effect saves each change. Compared: how many places hold the list, reusing the hook for other values, and whether `dispatch` stays the same function.

- **Decision & justification:** Choose B because `useReducer` keeps owning the list, so `dispatch` stays the same function and a loading city's effect isn't cancelled and restarted on every `App` render. The hook only gives the starting value and saves each change in an effect. The cost is that the list is in two places for a moment, but the hook's copy is only used as the starting value.

- **Concepts explained:** `localStorage` stores only text, so values go through `JSON.stringify` and `JSON.parse`. `getItem` returns `null` for a missing key, and `JSON.parse` throws on broken text.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 7: where the Error Boundary goes

- **Did:** Read about Error Boundaries and planned where to use one.

- **Options considered:** (A) around the whole app; (B) around the saved list; (C) around each saved city. Compared: what the user can still use after a crash, and which crashes each place catches.

- **Decision & justification:** Choose B because the most likely crash is broken saved data in the list (the `as T` case), and with the boundary only around the saved list, the search keeps working when the list fails. C wouldn't catch it, because the list itself crashes before any city is drawn.

- **Concepts explained:** An Error Boundary catches errors that happen while its children are being drawn and shows a fallback instead. It must be a class component, because hooks can't catch render errors.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 7: how the user recovers from a crash

- **Did:** Planned the fallback for the saved list.

- **Options considered:** (A) only a message; (B) a "Try again" button; (C) a "Clear saved locations" button. Compared: whether broken data in storage crashes again, and whether the user loses cities without a reason.

- **Decision & justification:** Choose B + C: "Try again" first, because a one-time crash shouldn't delete the user's cities, and "Clear saved locations" if it keeps crashing, because broken data in storage would crash again after every retry or refresh.

- **Known limit:** If the list is broken and the user presses Save, the reducer crashes in `App`, outside the boundary, so the whole page goes blank.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 7: the button that tests the boundary

- **Did:** Added the Error Boundary around the saved list. Planned a test button for it.

- **Options considered:** (A) a small component inside the boundary with its own state; (B) state in `App`, passed down to `SavedLocations`. Compared: whether "Try again" brings the list back, and whether the real list needs code only for testing.

- **Decision & justification:** Choose A because the crash state lives inside the boundary, so "Try again" resets it and the list comes back, while state in `App` would stay true and crash again. It also keeps test-only code out of the real `SavedLocations` component: just one small new file and one line in `App`.

- **Concepts explained:** A boundary catches errors only while components are being drawn, not inside click handlers. So the click changes state, and the next draw throws.

- **Skills used:** /log-decision

## 2026-12-14 — Splitting App into smaller parts

- **Did:** Planned how to split `App` (106 lines, three jobs).

- **Options considered:** For each job (getting the weather, showing the result, saving cities): keep it in `App`, move it into a component, or move it into a custom hook. Compared: what the user sees or doesn't see, how `handleSave` gets what it needs, and what is easier to test alone.

- **Decision & justification:** Showing moves into a `WeatherCard` component. Getting moves into `useWeatherSearch` and saving into `useSavedLocations`, because the hooks can be tested without drawing the whole page. Both hooks return their values to `App`, so `handleSave` stays there. `App` becomes the place that connects the parts.

- **Concepts explained:** Components hold what the user sees; custom hooks hold state and effects the user doesn't see.

- **Skills used:** /log-decision

## 2026-12-14 — When to write the tests

- **Did:** Built Features 2–7 first and split `App` into components and hooks. Coverage on GitHub is 22% before the tests.

- **Options considered:** (A) write tests together with each feature; (B) write the tests at the end. Compared: how fast the features are built, and how long the GitHub check stays red.

- **Decision & justification:** Choose B so the tests wouldn't break while code was still moving into new components and hooks.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 8: how to fake the network

- **Did:** Tested the reducer, the temperature conversions, the weather descriptions and `useLocalStorage`. Next are the parts that use the network.

- **Options considered:** (A) fake `fetch` with `vi.spyOn`; (B) fake my own `weather.ts` with `vi.mock`; (C) MSW, a library that catches the requests. Compared: which of my code really runs in the test, and whether it needs a new library.

- **Decision & justification:** Choose A for both `weather.ts` and `App`. To test `weather.ts` its own code must really run, so I can't replace it with B. In `App` tests the whole chain runs, including my real `fetchWeather`. It is one tool to learn and no new library, unlike C. The fake answers by URL, so it can serve both the geocoding and the forecast request.

- **Concepts explained:** Everything before the fake runs for real. `vi.spyOn` replaces a function during a test, and `vi.restoreAllMocks` puts the real one back.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 8: how to test the components

- **Did:** Tested all the helper functions, `useLocalStorage` and the weather requests (38 tests, 64% statement coverage). Next are the components.

- **Options considered:** (A) draw one component at a time with fake props; (B) draw the whole `App` with a fake `fetch`; (C) both. Compared: whether a wrong connection between parts is noticed, and how fast a failing test shows where the mistake is.

- **Decision & justification:** Choose C. A can't notice when `App` connects things wrongly (like giving `WeatherCard` the wrong units), while B does. But when a test fails, A shows faster which component has the mistake. So A is for the single components (`SearchBar`, `WeatherCard`, `SavedLocations`, `ErrorBoundary`) and B is for `App`, to check that everything works together with the fake server.

- **Behaviour or detail:** My tests check what the user can see and do: the text on the page, which buttons are enabled or disabled, and what changes after typing or clicking, like a city appearing or disappearing from the list. They don't check details inside my code, like state variable values or which hooks were called, because those can change without the user noticing anything.

- **Concepts explained:** `vi.fn()` is a fake function that remembers its calls, so a test can check what a component passes on.

- **Skills used:** /log-decision

## 2026-12-14 — Feature 2: page layout and where the CSS goes

- **Did:** Finished the tests (60 tests, 96% statement coverage). Planned the layout.

- **Options considered:** Layout: (A) one column; (B) side by side on wide screens. CSS: (A) one file; (B) CSS Modules, one file per component. Compared: what is visible with many saved cities, how easy it is to find a style, and whether class names can clash.

- **Decision & justification:** Side by side on wide screens, because with many saved cities a single column pushes the list far below the result, and I want to see the result and the list at the same time when I click Save. On a phone it becomes one column. It's only a few extra lines of CSS Grid. One CSS file, because the app is small (about 100 lines of CSS and a few class names), so it is easy to search and name clashes are easy to avoid. It's also the simplest to explain: one file imported once. For a bigger app I'd choose CSS Modules.

- **Concepts explained:** CSS Grid puts boxes into columns. A media query adds the second column only when the screen is wide enough.

- **Skills used:** /log-decision

## 2026-12-15 — Deploying the app

- **Did:** Added the layout and published the app: https://ayaagitay.github.io/rs-react-setup/functional-components/

- **Options considered:** (A) GitHub Pages; (B) Netlify; (C) Vercel. Compared: whether another account is needed, how much there is to set up, and how the site is updated.

- **Decision & justification:** Choose GitHub Pages because the starter already includes a deploy workflow for it, so there was not need another account or service like Netlify or Vercel. It also deploys automatically after the CI checks pass, so only code whose tests and coverage pass goes live, and every new push updates the site without me building and uploading it by hand.

- **Concepts explained:** GitHub Actions runs the checks after every push. When they pass, a second workflow builds the app and publishes it.

- **Skills used:** /log-decision

## 2026-12-15 — Splitting SavedLocationItem

- **Did:** Cleaned up the lint warnings in the tests and moved the refetch effect from `SavedLocationItem` into a custom hook.

- **Options considered:** (A) move the refetch effect into a custom hook; (B) move the weather lines into a small component. Compared: which part does a different job from the rest, and which part is useful to read and test alone.

- **Decision & justification:** Choose A, because fetching new weather is a different job from showing one saved city. It's the same split as `useWeatherSearch` in `App`, and the tricky refetch logic can then be read and tested on its own, while the component only draws the city.

- **Concepts explained:** The `max-lines-per-function` lint rule warns when a function has more than 50 lines. A custom hook is a function whose name starts with `use` and that can call other hooks.

- **Skills used:** /log-decision

## 2026-12-15 — Splitting App again

- **Did:** Moved building a saved city into its own function and the result area into its own component.

- **Options considered:** (A) move building the saved city into a plain function; (B) move the result area into a component; (C) both. Compared: what `App` needs to know, what can be tested without drawing anything, the number of props, and the length of `App` (A 51 lines, B 57, C 43). For the save time: `App` passes it in, or the function reads the clock itself.

- **Decision & justification:** Choose C, because `App` doesn't need to know how a saved city is built, so A becomes a pure function I can test without drawing anything. And B, even with five props, gives the result area its own component, so `App` only connects the parts and stays well under 50 lines instead of sitting right at the limit. `App` passes the time in, because with `Date.now()` inside, the function isn't pure: the same weather gives a different result every time. If `App` passes it in, my test can check the exact `fetchedAt` instead of just "any number". The clock is read in `App`, at the moment the user clicks Save, which is where it belongs.

- **Concepts explained:** A pure function always gives the same result for the same input and changes nothing outside itself.

- **Skills used:** /log-decision
