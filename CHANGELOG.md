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
