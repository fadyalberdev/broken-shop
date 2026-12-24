# 03: A private bag and one coupon

Visitors can put things in a bag, change how many they want, and use a coupon. Nobody ever sees or
changes another visitor's bag.

## What happens when you press "Add to bag"

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as Website (Next.js)
    participant A as API (FastAPI)
    participant D as Postgres
    B->>W: "Add noon-200"
    alt first time
        W->>A: open a sandbox
        A->>D: new row with a random id
        W-->>B: cookie with that id
    end
    W->>A: add noon-200, with the sandbox id
    A->>D: lock the sandbox, save the item
    A-->>W: the bag, with all totals
    W-->>B: the page with the new number
```

## A sandbox for each visitor

- A **sandbox** is one row in the database with a long random id. Whoever has the id has the bag, so
  the id works like a key.
- The key is in a **cookie** marked `httpOnly`. The browser sends it along, but scripts in the page
  cannot read it, so a bad script cannot steal it.
- A bag lives for 7 days. After that it no longer opens, and it is deleted the next time someone
  opens a new one. No separate cleaning program is needed.
- At most 60 new sandboxes a minute, for everyone together. A flood cannot fill the free database.
  The price of this simple rule: during a flood, a new visitor may have to wait a minute too.

## The tables

```mermaid
erDiagram
    SANDBOXES ||--o{ CART_ITEMS : holds
    PRODUCTS ||--o{ CART_ITEMS : "is in"
    COUPONS |o--o{ SANDBOXES : "is used by"
    SANDBOXES { uuid id "random key" timestamp created_at text coupon_code }
    CART_ITEMS { uuid sandbox_id int product_id int quantity "1 to 9" }
    COUPONS { text code int percent_off }
```

`cart_items` connects two tables. Its key is the pair sandbox + product, so the same product can never
be in a bag twice. It is one row with a quantity.

## Why the coupon can never count twice

Two choices make it impossible, not only unlikely:

1. A sandbox has **one place** for a coupon. Using the code again writes the same word in the same place.
2. The total is **never stored**. It is worked out from the items each time somebody looks.

A shop that stores the total, and takes 10% off _that_ after every change, has the bug we will plant on
purpose in ticket 05.

## Money in whole cents

`0.1 + 0.2` is not exactly `0.3` for a computer. So prices are whole numbers of cents. 10% of 1555 cents
is 155.5, and half a cent does not exist, so we drop it: 155 off, 1400 to pay. The three numbers always
add up.

## Never trust the browser

The page only offers 1 to 9, but anyone can send a request without our page. So the rule is checked in
three places: the menu (to be helpful), the API (for a clear answer) and the database (the last guard).
The browser never sends a price.

## Two quick clicks

Two requests can arrive together, both read "1" and both write "2". One click is lost. The API therefore
**locks** the sandbox while it changes it, and the second request waits its turn. A test sends eight at
once and expects eight.

## A bug the pictures caught

On a small phone a long total pushed the yellow box off the screen. Our "nothing sticks out" test stayed
green, because the page cuts off whatever sticks out, so there was nothing to scroll to. The test now
switches the cutting off before it measures. A green test only proves what it really looks at.

## Quiz ideas

1. Why does `sold_out` say yes or no, and not how many are left?
2. What could go wrong if the total was saved in the database?
3. Why is it fine to remove the same thing twice?
4. The menu already stops at 9. Why check again on the server?
