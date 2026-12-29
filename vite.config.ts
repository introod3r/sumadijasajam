// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Prevent Nitro v3 beta's Rolldown SSR splitter from creating circular chunks
  // (e.g. `server.mjs` <-> `server2.mjs` causing `createCsrfMiddleware is not a function`).
  nitro: {
    inlineDynamicImports: true,
  } as any,
  vite: {
    server: {
      host: "0.0.0.0",
      port: 8080,
      cors: true,
      allowedHosts: true,
    },
    preview: {
      host: "0.0.0.0",
      port: 8080,
      cors: true,
      allowedHosts: true,
    },
  },
});
