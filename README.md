# react-typescript-raw-html

## How to?

Install `react-typescript-raw-html` in an app with matching versions of `react` and `react-dom`. Then, with React 18 or 19 and a `<div id="container"></div>` on the page:

```tsx
import { createRoot } from 'react-dom/client';
import { HTMLComponent } from 'react-typescript-raw-html';

const html = `
    <div align="right">Text in div</div>
    <span draggable="false">Text in span</span>
    <a href="http://google.com/">Link to Google</a>
`;
const container = document.querySelector('#container');

if (container) {
    createRoot(container).render(<HTMLComponent rawHTML={html}/>);
}
```

Still on React 16.14 or 17? Use `render` from `react-dom` instead: `render(<HTMLComponent rawHTML={html}/>, container)`.

By default, scripts are shown as text (`onScript="asText"`). To run scripts from trusted HTML, use `onScript="run"`. Use `onScript="omit"` to skip script tags or `onScript="error"` to throw when one is found.

## Why?

Because sometimes it is entirely correct to generate pure HTML on the server without any React at all (think Python libraries like [Plotly] or [Bokeh], for example). But the output of these libraries, when used directly in React app, forces one to jump through hoops just to render it *somehow* with all those inline scripts, and even more - to render it correctly and efficiently. This package is intended to encapsulate these "hoops" inside it.

## How?

The approach is fairly simple:
- insert the raw HTML string into a detached `<div>`;
- traverse the children of this object;
- convert each child into React element.

### That's all, really?!

Well, there were two main caveats:
- we have to manually convert DOM properties to React ones;
- and what is sometimes more important: the scripts, when inserted by React `<script>` component, won't run automatically.

Although, you shouldn't worry about these cases. I should.

### Will it work in any possible case? Is it production-ready?

It needs to be thoroughly tested, so I can't guarantee this for now. The component runs in the browser, not during React server-side rendering.

**Only pass trusted HTML.** This package is not a sanitizer: skipping or rejecting `<script>` tags doesn't make other markup safe.

For the source map and build and test commands, see [AGENTS.md](AGENTS.md).

[Plotly]: https://plotly.com/python/
[Bokeh]: https://docs.bokeh.org/
