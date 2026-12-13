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
