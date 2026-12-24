# Library checklist

## Rendering tests

- [x] **`should render entire page`** — [Verify](test/HTMLComponent.test.tsx) that `.col-6` computes to `50px` inside the `100px` parent after the [local stylesheet](test/fixtures/grid.css) loads.
- [x] **`should render raw HTML deeply`** — Check the link and nested image attributes, the span's text and inline styles, and the emphasized text inside `<b><i>…</i></b>`.

## Earlier goal to clarify

- [ ] **Define the scope of script protection.** The original README (`41a735e`) promised protection against arbitrary script execution. `onScript` was added later (`5c3b79e`) and makes execution of parsed `<script>` tags opt-in. Decide whether that meets the original goal or whether any broader protection is in scope. The component still requires trusted HTML; it does not sanitize markup.

## Update dependencies

- [x] **Support React and React DOM 19.** Use a ref for the placeholder in [Script.tsx](src/components/Script.tsx) and `createRoot` in modern browser tests and the [README example](README.md).
- [x] **Decide which older majors to support.** Verified matching React/React DOM pairs 16.14.0, 17.0.2, 18.3.1, and 19.3.1 in Chromium and Firefox. See [AGENTS.md](AGENTS.md) for how to repeat the checks.
- [x] **Refresh the toolchain.** Update TypeScript, React types, browser testing, linting, and build scripts. Verify the lockfile, audit, generated declarations, and packed package.
