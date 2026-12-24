# 04: An order that is paid once

A visitor turns the bag into an order and pays with a practice card. However often "Pay" is pressed, one
attempt is one payment.

## From bag to paid

```mermaid
stateDiagram-v2
    [*] --> Bag
    Bag --> Unpaid: Check out (prices are copied)
    Unpaid --> Unpaid: card refused, nothing charged
    Unpaid --> Closed: the bag changes
    Unpaid --> Paid: card works (bag is emptied)
    Closed --> [*]
    Paid --> [*]
```

- The order **copies** the prices. If a price changes while somebody is paying, they pay what they saw.
- An unpaid order is always an exact copy of the bag. When the bag changes, the old copy is thrown away,
  so nobody can pay for yesterday's bag. The database allows only one unpaid order for each visitor.
- One address shows the order before and after paying. Going back or reloading cannot show an old state.

## Why people get charged twice

Somebody presses "Pay". The internet is slow, nothing seems to happen, so they press again. The shop now
has two requests that look the same. Is it one purchase or two? Without help the server cannot know.

The help is an **attempt number**. The page gets it from the server and sends it along with "Pay":

```mermaid
sequenceDiagram
    participant P as Page
    participant A as API
    participant D as Postgres
    P->>A: pay order 7, attempt 0
    P->>A: pay order 7, attempt 0 (pressed again)
    A->>D: lock, attempt 0 is new, save the payment
    D-->>A: saved
    A-->>P: paid
    A->>D: lock, attempt 0 is already there
    A-->>P: paid (the same answer, no second payment)
```

Doing something twice with the same result as doing it once is called **idempotent**. Real payment
companies work the same way and call the number an *idempotency key*.

## Three guards, from friendly to strict

1. The **page** ignores a second press while the first is still busy. This helps people, but proves
   nothing: two tabs or a robot go around it.
2. The **API** locks the visitor's sandbox, so requests take turns, and looks for the attempt number.
3. The **database** has a unique rule on order + attempt. Even if the code above had a mistake, the second
   row would be refused.

A test presses "Pay" eight times at the same moment and counts one payment. Another test skips our code
and tries to write two rows straight into the database.

## All or nothing

Paying does four things: save the payment, mark the order as paid, empty the bag, write the log. They
happen in one **transaction**. If the power goes out halfway, none of them happened. There is never a
payment without a paid order.

## The activity log

Every change writes a line in `events`: what happened, when, and to what. It is part of the same
transaction, so it cannot disagree with the data. `GET /shop/events` shows a visitor's own log. On-Call
and Bug Replay will read it to find out what went wrong. A second press is written down too, as
`payment.repeated`.

## No real card, on purpose

There are two practice cards to pick from and nowhere to type. A field for a card number would invite
somebody to fill in a real one. What we never ask for, we can never lose.

## Quiz ideas

1. Why does the attempt number come from the server and not from a counter in the page?
2. What would go wrong if the bag was emptied before the payment was saved?
3. The page already ignores a second press. Why is that not enough?
4. After a refused card the attempt number goes up. What would happen if it did not?
