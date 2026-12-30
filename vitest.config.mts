import { defineConfig } from "vitest/config";

export default defineConfig({
  // Next compiles JSX itself (tsconfig "preserve"), so tell Vitest how to.
  esbuild: { jsx: "automatic" },
});
