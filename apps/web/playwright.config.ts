import { defineConfig, devices } from "@playwright/test";

export const DATABASE_URL =
  process.env.SHOP_E2E_DATABASE_URL ?? "postgresql://shop:shop@127.0.0.1:5433/shop_e2e";

const web = (port: number, api: string) => ({
  command: `npx next start -p ${port}`,
  port,
  env: { SHOP_API_URL: api },
});

// Three copies of the built site: a healthy API, a slow API, and no API at all.
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  use: { ...devices["Desktop Chrome"], trace: "retain-on-failure" },
  webServer: [
    {
      command:
        "uv run alembic upgrade head && uv run python -m app.seed && uv run uvicorn app.main:app --port 8011",
      cwd: "../api",
      url: "http://127.0.0.1:8011/health",
      env: { SHOP_DATABASE_URL: DATABASE_URL },
    },
    { command: "node e2e/sleepy-api.mjs", url: "http://127.0.0.1:8012/health" },
    web(3011, "http://127.0.0.1:8011"),
    web(3012, "http://127.0.0.1:8012"),
    web(3013, "http://127.0.0.1:8019"),
  ],
});
