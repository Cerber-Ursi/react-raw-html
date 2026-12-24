# Working in react-raw-html

This repository is the source of the npm package `react-typescript-raw-html`, a browser-only React component for rendering trusted HTML. See [README.md](README.md) for consumer usage and the trust boundary, and [TODO.md](TODO.md) for unfinished work and dependency upgrades.

## Repository map

| Task | Start here |
| --- | --- |
| Change the public API | [`src/index.ts`](src/index.ts) exports `HTMLComponent`, `HTMLComponentProps`, and `ScriptBehaviour`. [`package.json`](package.json) points consumers to `dist/index.js` (CommonJS) and `dist/index.d.ts`. |
| Change node or attribute conversion, or script policy | [`src/components/HTMLComponent.tsx`](src/components/HTMLComponent.tsx) parses HTML via `innerHTML` on a detached `<div>`, recursively maps its children, and dispatches `onScript`. |
| Change script insertion or load ordering | [`src/components/Script.tsx`](src/components/Script.tsx) copies script text and attributes into a new element and appends it to a placeholder `<div>` from `componentDidMount`. `HTMLComponent.scriptRender` supplies the ordering promises. |
| Add a regression test | [`test/HTMLComponent.test.tsx`](test/HTMLComponent.test.tsx) tests DOM output, script policies, and load order against `src/`. [`test/ErrorBoundary.tsx`](test/ErrorBoundary.tsx) captures render errors for assertions. |
| Change build or test tooling | [`tsconfig.json`](tsconfig.json) is shared by the build and Karma; [`tsconfig.build.json`](tsconfig.build.json) excludes tests. [`karma.conf.js`](karma.conf.js) configures Jasmine and `karma-typescript` in real browsers. |

Edit TypeScript in `src/`, not the generated files in `dist/`. `dist/` is tracked and is what package consumers run. After source changes, rebuild and check the generated JavaScript, declarations, and source maps for drift.

## Verification

- Use Yarn Classic (`yarn.lock` v1): `yarn install --frozen-lockfile`. Keep the pinned TypeScript 3.4 and React/ReactDOM 16.8 versions when checking existing behavior.
- `yarn build` clears and regenerates `dist/`. It does not run tests.
- `yarn test` runs Karma once (port 9876) with Chrome and Firefox. For one browser without a display, use `yarn test --browsers ChromeHeadless` or `yarn test --browsers FirefoxHeadless`. Set `CHROME_BIN` or `FIREFOX_BIN` if needed. The external-script tests load jQuery and jquery-once from `code.jquery.com` and `cdn.jsdelivr.net`; network failures can cause timeouts.
- `yarn run tslint --project .` lints without modifying files. `yarn run check` applies fixes. The Husky pre-commit hook runs check, build, then `yarn git-add`, which stages files broadly; avoid invoking that helper for routine verification.
- `prepack` runs tests but does not build. Regenerate `dist/` before packaging runtime changes.

## Behavior to preserve and gaps to test

- Rendering depends on the browser's fragment parser and `document`. It is not React SSR, a full-document renderer, or an HTML sanitizer. The mapper converts `class` to `className`, turns inline styles into a React style object, and drops whitespace-only text nodes. Most other attributes are passed as strings.
- Keep the four `onScript` modes distinct; `asText` is the JSX default. `run` uses `ReactDOM.findDOMNode`, removed in React 19. Script insertion is mount-only, so a `rawHTML` update doesn't rerun a script component that React reuses.
- Script ordering spans the recursive walk of one `HTMLComponent` render. Each `run` script receives every preceding script's promise, not just its direct predecessor: an inline script resolves its promise before it waits to be inserted. External scripts resolve their promise on `load` only, so a failed load can block later scripts.
- The current suite covers basic and nested markup, all script policies, and successful inline/external sequencing. It does not cover failed external loads or updates to an already-mounted script. Prefer local fixtures for new loading tests so they do not depend on a CDN.
