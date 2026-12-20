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

## 2026-12-21 — Scope and order of work

- **Did:** Planned the order of work: setup → layout with `Outlet` → About → 404 → list with pagination in the URL → search in the URL → unit tests (≥80% statements) → E2E for pagination, search and 404 → deploy → PR into `routing`.

- **Options considered:** Build all nine features, or leave out master-detail (Feature 4) and its E2E journey. Compared: the points each feature is worth, which features have penalties when they're missing (E2E, coverage, deploy, `CHANGELOG.md`), and how much time is left.

- **Decision & justification:** Deferred by student — master-detail (Feature 4) and the open/close-detail E2E journey are left out for now; revisit after the PR is ready, if there is time.

- **TODO:** Decisions still to make before their steps: URL schema, unit test strategy, E2E structure, where to deploy (Netlify planned; reason still to give).
