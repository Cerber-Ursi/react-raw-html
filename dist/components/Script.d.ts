import { Component } from "react";
import type { ReactElement } from "react";
interface IScriptProps {
    rawTag: HTMLScriptElement;
    loaders: Array<Promise<void>>;
    defer: {
        callback: () => void;
    };
}
export declare class Script extends Component<IScriptProps> {
    private readonly container;
    private inserted;
    render(): ReactElement;
    componentDidMount(): Promise<void>;
}
export {};
