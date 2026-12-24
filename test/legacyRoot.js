import { render, unmountComponentAtNode } from "react-dom";

export function createRoot(container) {
    return {
        render: (element) => render(element, container),
        unmount: () => unmountComponentAtNode(container),
    };
}
