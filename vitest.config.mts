import { fileURLToPath } from "node:url";
import { playwright } from "@vitest/browser-playwright";
import { version } from "react";
import { defineConfig } from "vitest/config";

export default defineConfig({
    publicDir: "test/fixtures",
    resolve: {
        // Only the test harness mounts a root. React 16 and 17 lack react-dom/client.
        alias: Number.parseInt(version) < 18 ? {
            "react-dom/client": fileURLToPath(new URL("./test/legacyRoot.js", import.meta.url)),
        } : {},
    },
    test: {
        browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }, { browser: "firefox" }],
        },
    },
});
