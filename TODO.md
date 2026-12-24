# Open work

## Unfinished rendering tests

Both cases in [test/HTMLComponent.test.tsx](test/HTMLComponent.test.tsx) currently check only that `#inner` exists.

- [ ] **`should render entire page`** — Wait for the linked stylesheet to load, then verify that `.col-6` computes to `50px` inside the `100px` parent. Use a local stylesheet fixture so the assertion doesn't depend on a CDN.
- [ ] **`should render raw HTML deeply`** — Check the link and nested image attributes, the span's text and inline styles, and the emphasized text inside `<b><i>…</i></b>`.

## Earlier goal to clarify

- [ ] **Define the scope of script protection.** The original README (`41a735e`) promised protection against arbitrary script execution. `onScript` was added later (`5c3b79e`) and makes execution of parsed `<script>` tags opt-in. Decide whether that meets the original goal or whether any broader protection is in scope. The component still requires trusted HTML; it does not sanitize markup.

## Update dependencies

- [ ] **Support the latest stable React and React DOM.** React 19 removed both `findDOMNode` and `ReactDOM.render`. Use a ref for the placeholder in [Script.tsx](src/components/Script.tsx) and migrate the browser tests and [README example](README.md) to `createRoot` for modern React.
- [ ] **Decide which older majors to support.** Evaluate React 18 alongside 19 before deciding on a minimum. The `react >= 16.0.0` peer range in [package.json](package.json) isn't evidence of compatibility: development uses 16.8.6. Test rendering, all four `onScript` modes, and inline/external script ordering on each supported major with matching React DOM. Align peer declarations and documentation with the results.
- [ ] **Refresh the rest of the toolchain.** Review runtime dependencies, TypeScript, React types, browser test tooling, linting, and build scripts. Remove unused packages, update the lockfile, and verify the build, generated declarations, lint, and browser tests.
