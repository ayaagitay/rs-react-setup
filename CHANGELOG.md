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
