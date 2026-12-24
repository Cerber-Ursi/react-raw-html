import { Component, createRef } from "react";
import type { ReactElement } from "react";

interface IScriptProps {
    rawTag: HTMLScriptElement;
    loaders: Array<Promise<void>>;
    defer: { callback: () => void; };
}

export class Script extends Component<IScriptProps> {

    private readonly container = createRef<HTMLDivElement>();
    private inserted = false;

    render(): ReactElement {
        return <div ref={this.container}/>;
    }

    async componentDidMount() {
        const script = document.createElement("script");
        script.textContent = this.props.rawTag.textContent;
        for (const prop of this.props.rawTag.attributes) {
            script.setAttribute(prop.name, prop.value);
        }
        if (script.src) {
            script.addEventListener("load", this.props.defer.callback);
        } else {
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
