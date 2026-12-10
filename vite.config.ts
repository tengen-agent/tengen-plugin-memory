import tailwindcss from "@tailwindcss/vite";
import { tengenPluginFederation } from "@tengen-agent/plugin-vite";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [
        tailwindcss(),
        tengenPluginFederation({
            name: "tengen_memory",
            entry: "./src/index.tsx",
            // Host design-system primitives (@tengen-agent/ui) come from the app singleton.
            hostUi: true,
        }),
    ],
    esbuild: { jsx: "automatic", jsxImportSource: "react" },
    test: { environment: "jsdom" },
});
