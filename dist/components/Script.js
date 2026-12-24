"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Script = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
class Script extends react_1.Component {
    constructor() {
        super(...arguments);
        this.container = (0, react_1.createRef)();
        this.inserted = false;
    }
    render() {
        return (0, jsx_runtime_1.jsx)("div", { ref: this.container });
    }
    async componentDidMount() {
        const script = document.createElement("script");
        script.textContent = this.props.rawTag.textContent;
        for (const prop of this.props.rawTag.attributes) {
            script.setAttribute(prop.name, prop.value);
        }
        if (script.src) {
            script.addEventListener("load", this.props.defer.callback);
        }
        else {
            this.props.defer.callback();
        }
        await Promise.all(this.props.loaders);
        // Strict Mode can replay the mount before the loaders settle.
        const node = this.container.current;
        if (node && !this.inserted) {
            this.inserted = true;
            node.appendChild(script);
        }
    }
}
exports.Script = Script;
//# sourceMappingURL=Script.js.map