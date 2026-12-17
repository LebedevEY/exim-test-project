import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  testMatch: "**/*.pw.ts",
  use: {
    baseURL: "http://127.0.0.1:3080",
    channel: process.env.PW_CHANNEL || undefined,
  },
  timeout: 30000,
});
