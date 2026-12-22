# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Choosing the router

- **Did:** Read Task 2 and the routing reading. Chose the router before installing anything.

- **Options considered:** (A) React Router; (B) TanStack Router. Compared: the API this task uses (nested layouts with `Outlet`, path params, search params), how each loads data, how much there is to learn and install, and how the choice fits the later state and query tasks (the course's "library paths").

- **Decision & justification:** React Router, because it covers everything this task needs (`Outlet`, `useParams`, `useSearchParams`), the course reading teaches it, and I can fetch with `useEffect` like in Task 1.

## 2026-12-21 — React Router: declarative or data mode

- **Did:** Compared the two React Router modes before setting up the routes.

- **Options considered:** (A) declarative mode, with `BrowserRouter` and `Routes`/`Route` in JSX, where components fetch their own data; (B) data mode, with `createBrowserRouter` and `RouterProvider`, where loaders run before a route renders. Compared: where the loading and error states live, what a component test needs to set up, and whether this app is big enough to gain from loaders.

- **Decision & justification:** Declarative mode, because the app is just a list, a detail view and search, so loaders don't add much, and keeping loading and errors in the component means my tests only need `MemoryRouter` and a mocked `fetch`.

- **Concepts explained:** In declarative mode the router only matches URLs to components; fetching stays in the components. In data mode the router also loads data before it shows a route.

## 2026-12-21 — Route tree and where the 404 page goes

- **Did:** Sketched the route tree: a pathless `Layout` (header, nav, `<Outlet />`) with three children: `/` → `CatalogPage`, `/about` → `AboutPage`, `*` → `NotFoundPage`.

- **Options considered:** Put the 404 route inside the shared layout or outside it. Compared: what the user sees on a wrong URL and how they get back into the app.

- **Decision & justification:** Inside the layout, because someone who lands on a wrong URL still sees the nav and can click back to the catalog, not just the single link on the 404 page.

- **Concepts explained:** A layout route keeps its parts (header, nav) on screen while the child route drawn in its `Outlet` changes, so moving between pages doesn't reload the whole page. A plain `<a href>` makes the browser load the page again from the server, so React starts from zero and state is lost; `Link` and `NavLink` stop that and change the URL with the History API (`pushState`), so only the `Outlet` content changes.

## 2026-12-21 — URL schema for the list and the detail

- **Did:** Planned the URLs before building the list: `/?page=1&search=` for the list, `/character/:id` for the detail as a child route of the list, keeping the same query string (e.g. `/character/5?page=3&search=rick`).

- **Options considered:** (A) everything in the query (`/?page=2&search=rick&details=5`); (B) path params (`/:page/:id`); (C) the list in the query and the detail in the path. Compared: whether a shared link restores the same screen, Back/Forward, whether the URL always matches what's on screen (`?page=1` by default, page 1 after a new search), and how the detail is drawn beside the list through an `Outlet`.

- **Decision & justification:** C, the list in the query and the detail in the path, because page and search are optional view settings that can be combined, while the character id says which thing you're looking at, and putting it in the path makes it a child route of the list, so it renders beside it through the `Outlet`.

- **Concepts explained:** The query string isn't part of route matching, so `/character/5?page=3&search=rick` still matches the detail route, and the list reads `page` and `search` from the same query string, so it keeps showing page 3 of the "rick" results.

## 2026-12-21 — Character data and "no results" from the API

- **Did:** Explored the Rick & Morty API in the browser (`?page=2&name=rick` and `?name=zzzz`) and planned `src/types.ts` and `src/api/characters.ts`.

- **Options considered:** Which character fields to type (the whole object or only what the list shows), and how the fetch function reports a search with no results (the API answers `404` with `{ "error": "There is nothing here" }`) compared to a real failure. Compared: what the page needs to show a friendly message vs a real error, like "city not found" in Task 1.

- **Decision & justification:** The `Character` type has only `id`, `name`, `status`, `species` and `image`, because the list shows image, name, status and species and needs the id for the key and later for the detail link; more fields come with the detail view. `info.pages` gives the page count, used to disable Next on the last page. A `404` means "nothing found", so the function returns `null` and the page shows "No characters found"; any other non-ok status or a network error throws, and the page shows a real error message.

- **Concepts explained:** `info` holds `count`, `pages`, `next` and `prev` (`null` at the ends).

## 2026-12-21 — A page number past the last page, and the type of `status`

- **Did:** Checked `?page=99` in the browser: the API answers with the same `404` and `{ "error": "There is nothing here" }` as a search with no results.

- **Options considered:** Page past the end: show the same "No characters found" message, or handle it as a separate case. `status`: type it as `string`, or as the union `'Alive' | 'Dead' | 'unknown'`. Compared: how often a user reaches the case and what they see, and which type catches a typo at compile time.

- **Decision & justification:** The same "No characters found" message for `?page=99`, on purpose: typing a page number by hand is rare, the user still sees a clear message, and the nav and the link back are there. `status` is the union, because with `string` a typo like `status === 'alive'` compiles and is just always false, while the union makes TypeScript report it.

- **TODO:** Maybe add a "Go to page 1" link to the "No characters found" message, if there is time.

## 2026-12-21 — Building the request URL and typing the response

- **Did:** Planned the details of `src/types.ts` and `src/api/characters.ts` before writing them.

- **Options considered:** How to type `next` and `prev`, how to build the URL when the search is empty or has a space, and how to type the JSON without `any`: a type annotation, or a runtime validator. Compared: what the API really sends, and what happens if the data has a different shape.

- **Decision & justification:** `next` and `prev` are `string | null`, because `prev` is null on the first page and `next` is null on the last. `URLSearchParams` builds the URL because it encodes special characters like spaces, and `name` is only added when the search isn't empty, so an empty search loads the normal list. The JSON gets its type with `const data: CharactersResponse = await response.json()`: this trusts the API to send that shape. A validator like zod would be stricter, but for one public API with a known format this is enough for this task.

- **Concepts explained:** A type annotation is only checked at compile time; it doesn't check the data that arrives while the app runs. The `404` check comes before `!response.ok`, because a 404 isn't "ok" and would throw instead of returning `null`. An aborted request is ignored by the code that called `abort()`, because only it knows the error is expected.

## 2026-12-21 — Where the list is fetched and what state it needs

- **Did:** Planned the state and the effect of `CatalogPage` before building the list.

- **Options considered:** (A) the fetch effect inside `CatalogPage`; (B) a custom hook that `CatalogPage` calls. Compared: how many jobs the page has, how it is tested, and whether anything else needs the same logic.

- **Decision & justification:** A, the effect stays in `CatalogPage`, because it only has one job (show the list for the URL's page and search), nothing else needs this logic, and I can test it through the page with `MemoryRouter` and a mocked `fetch`. `page` and `search` are read from the URL; data, loading and error are in `useState`. The total pages come from `data.info.pages`, so they aren't separate state.

- **Concepts explained:** If `page` were in both the URL and the state, they could disagree: pressing Back would change the URL but not the state, so the screen would show the wrong page.

## 2026-12-21 — A missing or invalid page in the URL

- **Did:** Planned what happens for `/`, `/?page=abc` and `/?page=-1`.

- **Options considered:** (A) show page 1 and leave the URL alone; (B) correct the URL to `?page=1`. Compared: whether the URL always matches the visible page, the task's FAQ about `?page=1`, and where Back goes after a correction.

- **Decision & justification:** B, correct the URL to `?page=1` with `replace`, because the FAQ says page must always be in the URL, the URL then always matches the screen, and `replace` means Back doesn't return to the broken URL.

## 2026-12-21 — Resetting the list when the page or search changes

- **Did:** Built `CharacterList`, `Pagination` and the first version of `CatalogPage`. Lint reported `setLoading(true)` directly inside the effect as an error, so the loading state needed a new plan.

- **Options considered:** (A) work out `loading` while rendering, by storing which page and search the result belongs to; (B) remount a child component with a `key` made from page and search. Compared: how many state values are left, whether the old list can appear under a new page number, and which one is easier to explain.

- **Decision & justification:** B. `CatalogPage` only reads and validates the URL, and a child `CharacterResults` gets a key from page and search. When they change, React throws away the old component and makes a new one, so loading starts as true, data is null, and the old list can never appear under a new page number. The effect doesn't need `setLoading(true)` or `setError(null)` anymore, and it's easier for me to explain: new key, fresh component. It also brings `CatalogPage` under 50 lines. This changes the earlier decision to keep the effect in `CatalogPage`: it moves into `CharacterResults`. The error message will be "Couldn't load characters. Check your connection and try again."

- **Concepts explained:** An effect runs after the render, so the first render after a page change showed the new page number above the old characters, with nothing saying it was loading. A new `key` makes React unmount the old component and mount a new one with fresh state.

## 2026-12-21 — When the search goes into the URL

- **Did:** Planned `SearchBar` before building it.

- **Options considered:** (A) when the user submits the form; (B) while they type, usually with a debounce. Compared: how many requests one search makes, what Back does after typing "rick", and how much code and testing each needs.

- **Decision & justification:** A, on submit. One search is one request and one history entry, so Back after "rick" goes straight to the previous search. With typing, every letter or pause would be a request, and Back would step through "r", "ri", "ric". Submit also needs no debounce code and is easier to test. A search always sets page back to 1, because page 5 of the new results may not exist, and the user would see "No characters found" even though there are matches.

- **Concepts explained:** Typing only fills the history if each change is pushed; with `replace` it wouldn't.

## 2026-12-21 — Keeping the search input in step with the URL

- **Did:** Planned how the input follows the URL after Back or a link.

- **Options considered:** An input with its own state or an uncontrolled input with `defaultValue`, and a `key` on `SearchBar` made from the URL's search. Compared: what the input shows after going Back from "rick" to an empty search, and whether state is needed at all.

- **Decision & justification:** An uncontrolled input with `defaultValue`, plus `key={search}` on `SearchBar`. `defaultValue` only sets the value once, when the input first mounts, so on its own it wouldn't update after Back. With the key, `SearchBar` remounts when the URL's search changes and the input shows the new value. No `useState` is needed.

## 2026-12-21 — Master-detail: now or later

- **Did:** Finished search and looked at what Feature 4 (master-detail) still needs: fetching one character, a detail component, a `character/:id` child route, links that keep the query string, tests and layout.

- **Options considered:** Build it now, or after the tests, the deploy and the PR. Compared: the time left, what is lost if time runs out halfway, and whether tests would need rewriting.

- **Decision & justification:** Deferred by student — the tests come first; revisit after the PR is ready, if there is time.

## 2026-12-21 — Unit test strategy

- **Did:** Wrote 15 tests for routing, pagination, search and errors, all through `App` with `MemoryRouter` and a fake `fetch` (100% statements, 83% branches).

- **Options considered:** Test everything through `App`, test each component on its own, or mix the two. Compared: which one notices parts that are connected wrongly, how quickly a failure points to the cause, and how many tests break when code moves between components.

- **Decision & justification:** Declined by student — chose testing everything through `App`, but gave no reason when asked. Justification still owed.

- **Concepts explained:** Coverage shows which lines ran, not which behaviour is protected. `MemoryRouter` has no Back button, so a small test-only component calls `navigate(-1)`.

## 2026-12-21 — Unit test strategy: the reason

- **Did:** Gave the justification that was still owed in the "Unit test strategy" entry.

- **Decision & justification:** I test mostly through `App` in a `MemoryRouter`, because that's how the user uses the app and it catches parts that are wired up wrong.

## 2026-12-21 — E2E: how the specs are organised

- **Did:** Planned the Playwright specs for pagination, search and 404.

- **Options considered:** (A) selectors written directly in each test; (B) a page-object helper. Compared: how many tests share the same steps, how many places change if a button is renamed, and how easy a test is to read on its own.

- **Decision & justification:** A, inline selectors. There are only 3–4 short specs and they barely share steps, so a page object would add a file without saving code. Each test reads top to bottom on its own. If a button gets renamed, I change it in one or two places, which is fine at this size.

## 2026-12-21 — E2E: real API or fake answers

- **Did:** Chose what the E2E tests talk to.

- **Options considered:** (A) the real Rick & Morty API; (B) fake answers with `page.route()`. Compared: what happens in CI if the API is slow or down, whether an API change is noticed, and what the unit tests already cover.

- **Decision & justification:** A, the real API. The unit tests already use a fake `fetch` for every case (empty, 404, network and server errors), so E2E is the place to check that the real app works with the real API, and that's also how I'd notice if the API changed. The risk is that a slow or down API makes CI fail, so the checks stay loose (the URL and that some result is visible, not exact names or counts), and I rely on Playwright's auto-waiting instead of fixed timeouts.
