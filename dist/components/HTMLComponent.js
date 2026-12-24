"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HTMLComponent = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const unreachable_ts_1 = require("unreachable-ts");
const Script_1 = require("./Script");
class HTMLComponent extends react_1.Component {
    constructor() {
        super(...arguments);
        this.scriptLoaders = [];
        this.mapChild = (child, index) => {
            if (child instanceof Element) {
                if (child instanceof HTMLScriptElement) {
                    return this.scriptRender(index, child);
                }
                let childComponent;
                switch (child.constructor) {
                    case HTMLHtmlElement:
                    case HTMLHeadElement:
                    case HTMLBodyElement:
                        childComponent = react_1.Fragment;
                        break;
                    case HTMLTitleElement:
                        return null; // don't use it at all
                    default:
                        childComponent = child.tagName.toLowerCase();
                }
                const props = Object.assign({ children: child.childNodes.length > 0 ? Array.from(child.childNodes).map(this.mapChild) : null, key: child.tagName + "-" + index }, this.mapAttributes(child));
                return (0, react_1.createElement)(childComponent, props);
            }
            else if (child instanceof Text) {
                const text = child.textContent;
                return !text || text.trim() === "" ? null : text;
            }
            else {
                return "Unknown node";
            }
        };
        this.mapAttributes = (child) => {
            const mapAttr = (attr) => {
                switch (attr.name) {
                    case "style":
                        const styleDeclaration = child.style;
                        const style = Array.from(styleDeclaration)
                            .reduce((obj, key) => {
                            const newKey = key.replace((/-(.)/g), (match) => match[1].toUpperCase());
                            return (Object.assign(Object.assign({}, obj), { [newKey]: styleDeclaration[key] }));
                        }, {});
                        return { style };
                    case "class":
                        return { className: attr.value };
                    default:
                        return { [attr.name]: attr.value };
                }
            };
            return Array.from(child.attributes).reduce((obj, prop) => (Object.assign(Object.assign({}, obj), mapAttr(prop))), {});
        };
        this.scriptRender = (index, script) => {
            switch (this.props.onScript) {
                case "run":
                    const existingLoaders = this.scriptLoaders.map((item) => item.promise);
                    const defer = {};
                    defer.promise = new Promise((ok) => defer.callback = ok);
                    this.scriptLoaders.push(defer);
                    return ((0, jsx_runtime_1.jsx)(Script_1.Script, { loaders: existingLoaders, defer: defer, rawTag: script }, "script-" + index));
                case "asText":
                    return script.outerHTML;
                case "omit":
                    return null;
                case "error":
                    throw new Error("Script tags are not allowed here");
                default:
                    return (0, unreachable_ts_1.unreachable)(this.props.onScript, "onScript prop value is unexpected: " + JSON.stringify(this.props.onScript));
            }
        };
    }
    render() {
        this.scriptLoaders = [];
        return (0, jsx_runtime_1.jsx)(react_1.Fragment, { children: this.parseHTML() });
    }
    parseHTML() {
        const div = document.createElement("div");
        div.innerHTML = this.props.rawHTML;
        return Array.from(div.childNodes).map(this.mapChild);
    }
}
exports.HTMLComponent = HTMLComponent;
HTMLComponent.defaultProps = {
    onScript: "asText",
};
//# sourceMappingURL=HTMLComponent.js.map