# Kadr

An invented camera shop in English and Arabic. Nothing here is for sale and every person in it is made up.
So far you can browse 12 products from a real database, fill a private bag, use a coupon and place an
order with a practice payment. The photos were
[made with AI](docs/photos.md).

Three bugs are planted on purpose. They are off for everyone, and `/en/bugs` switches them on for your own
visit only. In the code they are marked `PLANTED BUG`.

`/en/on-call` is a two-minute game: the shop charges people twice, and you find out why, stop it, repair it and
answer the customers. Its records are a real Postgres that runs inside the visitor's browser
([PGlite](https://pglite.dev)). The rules are in `apps/web/src/on-call`, and `?night=4821` always plays the same night.
The answer is scored out of 10 by plain rules in `reply-score.ts`, with the player's own words as proof for each point.

```
browser  ->  apps/web (Next.js)  ->  apps/api (FastAPI)  ->  Postgres
```

## Run it on your computer

You need [Docker](https://docs.docker.com/get-docker/), [uv](https://docs.astral.sh/uv/) and Node 24.

1. Start the database, from the main folder:

   ```sh
   docker compose up -d --wait
   ```

2. Start the API:

   ```sh
   cd apps/api
   cp .env.example .env
   uv run alembic upgrade head
   uv run python -m app.seed
   uv run uvicorn app.main:app --reload --port 8010
   ```

3. Start the website, in a second terminal:

   ```sh
   cd apps/web
   cp .env.example .env.local
   npm ci
   npm run dev -- --port 3010
   ```

4. Open http://localhost:3010. It opens in English or Arabic, whichever your browser asks for. The camera in the first photo should cost $289.

## See the database change the page

From the main folder, then reload the page:

```sh
docker compose exec db psql -U shop -c "UPDATE products SET price_cents = 25000 WHERE slug = 'halcyon-35'"
```

## Checks

GitHub runs all of these on every change.

| Folder     | Command                                                                           |
| ---------- | --------------------------------------------------------------------------------- |
| `apps/api` | `uv run ruff format --check`, `uv run ruff check`, `uv run mypy`, `uv run pytest` |
| `apps/web` | `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`           |
| `apps/web` | `npx playwright install chromium` once, then `npm run build` and `npm run e2e`    |

The tests use their own databases (`shop_test` and `shop_e2e`), so they never touch your local data.

## Put it online

The website and the API are two Vercel projects (`broken-shop` and `broken-shop-api`), and the database is on Neon.
Neither project is connected to GitHub, so a merge does not go online by itself. From `main`, with the checks passed:

```sh
cd apps/api && npx vercel deploy --prod   # also updates the database first
cd ../web && npx vercel deploy --prod
```

`SHOP_DATABASE_URL` (API, secret) and `SHOP_API_URL` (website) are set in Vercel, never in this repository.
