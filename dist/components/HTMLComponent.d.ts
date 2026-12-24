import { Component } from "react";
import type { ReactElement } from "react";
export type ScriptBehaviour = "run" | "omit" | "asText" | "error";
export interface HTMLComponentProps {
    rawHTML: string;
    onScript: ScriptBehaviour;
}
export declare class HTMLComponent extends Component<HTMLComponentProps> {
    private scriptLoaders;
    static defaultProps: {
        onScript: string;
    };
    render(): ReactElement;
    private parseHTML;
    private mapChild;
    private mapAttributes;
    private scriptRender;
}
