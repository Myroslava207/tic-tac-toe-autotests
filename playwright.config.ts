import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],

  // The default 5s is tight on a resource-constrained CI runner once several
  // browser workers are hitting the single-threaded dev server in parallel —
  // confirmed by probing the SUT directly: it's perfectly deterministic in
  // isolation, just occasionally slower to render under that contention.
  expect: {
    timeout: 10_000,
  },

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // Serves the untouched SUT (sut/index.html) so tests run against a stable,
  // repo-local copy instead of depending on a machine-specific file path.
  webServer: {
    command: `npx http-server ./sut -p ${PORT} -s -c-1`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
