import { defineConfig } from "vitest/config";

export default defineConfig({
          test: {
                    globals: true,
                    environment: "node",
                    setupFiles: "./vitest.setup.js",
                    // uncomment if you are writing unit tests for databases in different files
                    // fileParallelism: false
          }
});