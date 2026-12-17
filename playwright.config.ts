import { defineConfig } from '@playwright/test'

const webkit = process.env.WEBKIT_EXECUTABLE
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  retries: 0,
  timeout: 30000,
  reporter: 'line',
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
  },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', testMatch: '**/experience.spec.ts', use: { browserName: 'firefox' } },
    {
      name: 'webkit',
      testMatch: '**/experience.spec.ts',
      use: { browserName: 'webkit', launchOptions: webkit ? { executablePath: webkit } : {} },
    },
  ],
})
