# Working in react-raw-html

This repository is the source of the npm package `react-typescript-raw-html`, a browser-only React component for rendering trusted HTML. See [README.md](README.md) for consumer usage and the trust boundary, and [TODO.md](TODO.md) for unfinished work and dependency upgrades.

## Repository map

| Task | Start here |
| --- | --- |
| Change the public API | [`src/index.ts`](src/index.ts) exports `HTMLComponent`, `HTMLComponentProps`, and `ScriptBehaviour`. [`package.json`](package.json) points consumers to `dist/index.js` (CommonJS) and `dist/index.d.ts`. |
| Change node or attribute conversion, or script policy | [`src/components/HTMLComponent.tsx`](src/components/HTMLComponent.tsx) parses HTML via `innerHTML` on a detached `<div>`, recursively maps its children, and dispatches `onScript`. |
| Change script insertion or load ordering | [`src/components/Script.tsx`](src/components/Script.tsx) copies script text and attributes into a new element and appends it to a placeholder `<div>` from `componentDidMount`. `HTMLComponent.scriptRender` supplies the ordering promises. |
| Add a regression test | [`test/HTMLComponent.test.tsx`](test/HTMLComponent.test.tsx) tests DOM output, script policies, and load order against `src/`. [`test/ErrorBoundary.tsx`](test/ErrorBoundary.tsx) captures render errors for assertions. |
| Change build or test tooling | [`tsconfig.json`](tsconfig.json) checks source and tests; [`tsconfig.build.json`](tsconfig.build.json) emits only `src/`. [`vitest.config.mts`](vitest.config.mts) configures Vitest Browser Mode with Playwright and serves [`test/fixtures/`](test/fixtures/) locally. |

Edit TypeScript in `src/`, not the generated files in `dist/`. `dist/` is tracked and is what package consumers run. After source changes, rebuild and check the generated JavaScript, declarations, and source maps for drift.

## Verification

- Use Node 24 and Yarn Classic (`corepack yarn` if `yarn` is not on PATH). Run `yarn install --frozen-lockfile`, then `yarn playwright install --only-shell chromium firefox` on first setup or after upgrading Playwright.
- `yarn run check` runs TypeScript and Oxlint without fixing files. `yarn build` clears and regenerates `dist/`.
- [GitHub Actions](.github/workflows/ci.yml) runs checks, build, and browser tests on pushes and pull requests, not on local commits. If the build changes, adds, or removes files in `dist/`, CI fails. Run `yarn build` and commit the generated changes with the source.
- `yarn test` runs the suite in headless Chromium and Firefox. For one browser, use `yarn test --project=chromium` or `yarn test --project=firefox`. Use local fixtures, not remote CDN scripts.
- `yarn audit` checks the locked dependency tree. `prepack` runs checks, build, and browser tests.

## React compatibility

CI runs the Chromium and Firefox suite against matching React/React DOM pairs: 16.14.0, 17.0.2, 18.3.1, and the locked 19.x release. Only the locked job runs type checks, lint, and the `dist/` check. The older jobs test runtime compatibility, not older React type definitions.

To reproduce an older job after the frozen install, run `yarn add --dev --exact --pure-lockfile --ignore-scripts react@16.14.0 react-dom@16.14.0` and `yarn test` in a disposable copy. This changes `package.json` in that copy, not `yarn.lock`. React 16.14 is the minimum because the package uses `react/jsx-runtime`. Vitest aliases `react-dom/client` to [the legacy test adapter](test/legacyRoot.js) only for 16 and 17. React 18+ tests use the real `createRoot`.

## Behavior to preserve and gaps to test

- Rendering depends on the browser's fragment parser and `document`. It is not React SSR, a full-document renderer, or an HTML sanitizer. The mapper converts `class` to `className`, turns inline styles into a React style object, and drops whitespace-only text nodes. Most other attributes are passed as strings.
- Keep the four `onScript` modes distinct; `asText` is the JSX default. `run` uses a DOM ref and guards against duplicate insertion when Strict Mode replays mounts. Script insertion is mount-only, so a `rawHTML` update doesn't rerun a script component that React reuses.
- Script ordering spans the recursive walk of one `HTMLComponent` render. Each `run` script receives every preceding script's promise, not just its direct predecessor: an inline script resolves its promise before it waits to be inserted. External scripts resolve their promise on `load` only, so a failed load can block later scripts.
- The current suite covers basic and nested markup, all script policies, and successful inline/external sequencing. It does not cover failed external loads or updates to an already-mounted script.
