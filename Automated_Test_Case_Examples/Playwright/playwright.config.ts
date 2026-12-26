import { defineConfig, devices } from '@playwright/test';
import { DEMO_URL, LIVE } from './shared/environment.ts';

export default defineConfig({
  testDir: '.',
  timeout: LIVE ? 180_000 : 30_000,
  expect: { timeout: LIVE ? 30_000 : 5_000 },
  forbidOnly: !!process.env.CI,
  // No automatic retries: a retry can hide a flaky test, and on a live system
  // it would create a second requisition.
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    // Traces record everything typed, so they stay off when real passwords are used.
    trace: LIVE ? 'off' : 'retain-on-failure',
  },
  projects: [
    { name: 'ui', testMatch: '**/*.ui.spec.ts', use: { ...devices['Desktop Chrome'] } },
    { name: 'api', testMatch: '**/*.api.spec.ts' },
  ],
  webServer: LIVE
    ? undefined
    : { command: 'node demo-server/server.ts', url: DEMO_URL, reuseExistingServer: !process.env.CI },
});
