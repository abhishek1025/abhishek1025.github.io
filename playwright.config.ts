import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4371',
    channel: process.env.CI ? undefined : 'chrome',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1366, height: 850 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: {
    command: 'python3 -m http.server 4371 --bind 127.0.0.1 --directory dist',
    url: 'http://127.0.0.1:4371/',
    stderr: 'ignore',
  },
});
