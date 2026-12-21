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
