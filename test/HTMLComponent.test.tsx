import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { UnreachableError } from "unreachable-ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HTMLComponent, type ScriptBehaviour } from "../src";
import { ErrorBoundary } from "./ErrorBoundary";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
    container = document.createElement("div");
    container.id = "container";
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    root.unmount();
    container.remove();
});

function render(rawHTML: string, onScript?: ScriptBehaviour, onError?: (error: Error) => void) {
    flushSync(() => root.render(
        <StrictMode>
            <ErrorBoundary onError={onError}>
                <HTMLComponent rawHTML={rawHTML} onScript={onScript}/>
            </ErrorBoundary>
        </StrictMode>,
    ));
}

function checkNode<T extends Element>(node: Element, klass: new () => T, props: Partial<T>) {
    expect(node.constructor).toBe(klass);
    for (const [name, value] of Object.entries(props)) {
        expect(node).toHaveProperty(name, value);
    }
}

describe("Generally", () => {
    it("should shallowly render raw HTML", () => {
        render(`
            <div>Text in div</div>
            <span>Text in span</span>
        `);
        const nodes = container.children;
        checkNode(nodes[0], HTMLDivElement, {textContent: "Text in div"});
        checkNode(nodes[1], HTMLSpanElement, {textContent: "Text in span"});
    });

    it("should render HTML elements with attributes", () => {
        render(`
            <div align="right">Text in div</div>
            <span draggable="false">Text in span</span>
            <a href="http://google.com/">Link to Google</a>
        `);
        const nodes = container.children;
        checkNode(nodes[0], HTMLDivElement, {align: "right"});
        checkNode(nodes[1], HTMLSpanElement, {draggable: false});
        checkNode(nodes[2], HTMLAnchorElement, {href: "http://google.com/"});
    });

    it("should render raw HTML two levels deep", () => {
        render(`
            <div>
                <div id="inner">Text in inner div</div>
            </div>
        `);
        expect(container.querySelector("#inner")?.textContent).toBe("Text in inner div");
    });

    it("should render entire page", async () => {
        render(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Test page</title>
                    <link href="/grid.css" rel="stylesheet"/>
                </head>
                <body>
                    <div style="width: 100px;">
                        <div id="inner" class="col-6"></div>
                    </div>
                </body>
            </html>
        `);
        const inner = container.querySelector("#inner")!;
        await expect.poll(() => getComputedStyle(inner).width).toBe("50px");
    });

    it("should render raw HTML deeply", () => {
        render(`
            <div>
                <a id="link" href="https://github.com/Cerberuser/react-raw-html">
                    <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" alt="GitHub Logo"/>
                    Raw HTML React renderer on GitHub
                </a>
                <div id="inner">
                    <span style="align-content: baseline; display: none;">Hidden text</span>
                    <b><i>Highly emphasized text</i></b>
                </div>
            </div>
        `);
        const link = container.querySelector<HTMLAnchorElement>("#link")!;
        expect(link.href).toBe("https://github.com/Cerberuser/react-raw-html");
        expect(link.querySelector("img")?.alt).toBe("GitHub Logo");
        const span = container.querySelector<HTMLSpanElement>("#inner > span")!;
        expect(span.textContent).toBe("Hidden text");
        expect(span.style.alignContent).toBe("baseline");
        expect(span.style.display).toBe("none");
        expect(container.querySelector("#inner > b > i")?.textContent).toBe("Highly emphasized text");
    });
});

describe("Script handling types", () => {
    const script = '<script>document.getElementById("container").className += "ran";</script>';

    it("should by default render inline scripts as text", () => {
        render(script);
        expect(container.className).toBe("");
        expect(container.textContent).toBe(script);
    });

    it("should render inline scripts as text when asked so", () => {
        render(script, "asText");
        expect(container.className).toBe("");
        expect(container.innerText).toBe(script);
    });

    it("should execute inline scripts once even in Strict Mode", async () => {
        render(script, "run");
        await expect.poll(() => container.className).toBe("ran");
    });

    it("should omit inline scripts when asked so", () => {
        render(script, "omit");
        expect(container.className).toBe("");
        expect(container.innerHTML).toBe("");
    });

    it("should error on inline scripts when asked so", () => {
        const onError = vi.fn();
        render(script, "error", onError);
        expect(onError).toHaveBeenCalledWith(new Error("Script tags are not allowed here"));
    });

    it("should error on an unexpected script policy", () => {
        const onError = vi.fn();
        render(script, "gibberish" as ScriptBehaviour, onError);
        expect(onError).toHaveBeenCalledWith(new UnreachableError('onScript prop value is unexpected: "gibberish"'));
    });
});

describe("External scripts", () => {
    const first = '<script src="/append.js?first" data-value="first"></script>';
    const second = '<script src="/append.js?second" data-value="second"></script>';
    const inline = '<script>document.getElementById("test").append("inline");</script>';

    it("fetches a script and preserves its attributes", async () => {
        render(`<div id="test"></div>${first}`, "run");
        await expect.poll(() => container.querySelector("#test")?.textContent).toBe("first");
    });

    it("waits for an external script before executing inline code", async () => {
        render(`<div id="test"></div>${first}${inline}`, "run");
        await expect.poll(() => container.querySelector("#test")?.textContent).toBe("firstinline");
    });

    it("executes consecutive external scripts and inline code in order", async () => {
        render(`<div id="test"></div>${first}${second}${inline}`, "run");
        await expect.poll(() => container.querySelector("#test")?.textContent).toBe("firstsecondinline");
    });
});
