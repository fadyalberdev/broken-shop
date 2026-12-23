# Lesson notes 01: from the browser to the database

Raw notes for the course. They record what we built and why, while it is fresh.

## The trip of one page view

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as Website (Next.js)
    participant A as API (FastAPI)
    participant D as Database (Postgres)
    B->>W: GET /
    W-->>B: page frame + "Loading the product..."
    W->>A: GET /shop/products/halcyon-35
    A->>D: SELECT ... WHERE slug = 'halcyon-35'
    D-->>A: one row
    A-->>W: JSON
    W-->>B: the finished product, in the same answer
```

## Ideas to teach

- **Browser, server, API, database**: what each one does, and why the browser never talks to the database.
- **Request and answer**: address, method, status code (200, 404, 500), JSON.
- **Streaming**: the page frame arrives first and the slow part follows. See `apps/web/src/app/page.tsx`.
- **Whole cents**: `0.1 + 0.2` is not `0.3` on a computer, so money is stored as whole cents and turned into text in one place, `apps/web/src/lib/money.ts`.
- **Migrations**: the database's shape is changed by small saved steps, so every copy ends up the same.
- **Environment variables**: the same code runs at home and online; only the addresses and passwords change. Passwords never go in Git.
- **Git basics**: commit, branch, pull request, and what a failing check does.

## Choices and reasons

| Choice                                              | Reason                                                               |
| --------------------------------------------------- | -------------------------------------------------------------------- |
| The website's server calls the API, not the browser | One public address, and the API address stays out of the page        |
| `/health` does not touch the database               | It answers "is the API awake?" without waking the database too       |
| Tests use a real Postgres                           | A fake database would not catch a wrong migration or a broken rule   |
| The product is read fresh on every visit            | A price change must show at once; we can add caching when we need it |

## Try it

1. Change the price in the database (the command is in the README) and reload. Which boxes in the diagram did the new number pass through?
2. Stop the API and reload. What do you see, and which file decides that?
3. Ask for `/shop/products/nothing` from the API. Which status code comes back, and why is it not 200?
