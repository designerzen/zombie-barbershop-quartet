import { defineConfig } from "vite";

export default defineConfig({
  // Pages serves project sites below the repository name; local development stays at /.
  base: process.env.PAGES_BASE_PATH || "/",
});
