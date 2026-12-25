# 06: A game that replays itself

On-Call is a game of about two minutes at `/en/on-call`. The shop charges people twice. The player reads,
looks, fixes and answers, while more customers write in and others give up.

## Three parts that know little about each other

```mermaid
flowchart LR
    U[Screens<br/>components/on-call] -->|"actions, with a time"| G[Rules<br/>on-call/game.ts]
    U -->|questions| W[Web Worker]
    W --> D[(Postgres in<br/>the browser)]
    I[The incident<br/>on-call/double-charge.ts] --> G
    I --> D
```

- **The rules** know about time, customers and patience. They have never heard of payments.
- **The incident** holds the letters, the checks, the fixes and their SQL. Another incident is another file.
- **The screens** only show things and pass on what was pressed.

## Luck that repeats: seeded randomness

`Math.random()` gives something new every time, so a mistake could never be shown twice. We use our own dice.
They start from a number, the **seed**, and mix it in the same way on every throw. The same seed gives the
same numbers in the same order, so night 4821 always has the same people, cameras and patience. All of the
luck is used before the game starts.

## The state is worked out, not kept

A normal game keeps numbers and changes them: `lost = lost + 289`. We keep only a list of what the player did:

```
night 4821
0:31  check  payments
0:52  fix    refund   -> still broken, 0 people owed
1:10  fix    rule     -> stopped, 1 person owed
```

`play(night, actions, now)` plays the whole night again from the beginning, every second. It sounds wasteful,
but it is a few hundred tiny steps. In return, the same night and the same actions can only end the same way,
and later a server can work out the result for itself instead of believing the browser.

This is a small **state machine**: at each moment only some moves count. A reply before the problem is solved
is ignored, and nothing counts after the reply.

## Cause and damage

| Fix | The cause | The damage |
|---|---|---|
| Send the extra money back | still there | repaired, until the next customer |
| One order, one payment | stopped | still there |
| Both | stopped | repaired: **solved** |

The game never looks at which button was pressed to decide this. After every fix it asks the database to buy
something and send "Pay" twice, counts the payments, and then takes the test back with `ROLLBACK`, so it
leaves no trace.

The fix that works is a **unique index**: Postgres itself refuses a second payment for the same order. Old
orders already have two payments, and Postgres will not build an index over data that breaks its rule. So the
index only covers the orders that come next (`WHERE order_id > ...`). That is what "stop it from now on" means,
and why the old damage needs its own repair.

Locking the button is the tempting answer. It helps, but a phone on a slow connection can send the same request
again without any press. A rule belongs at the place that takes the money.

## A Web Worker

A page has one thread. If it is busy starting a database, buttons stop answering. A **Web Worker** is a second
thread with no access to the page. The two only send each other messages, like two people passing notes. Our
notes have a number, so each answer finds its question.

The files of the database are 6 MB. We pack them once after `npm install` and unpack them in the worker, which
makes the whole download about 6 MB instead of 10.

## Timers

- The clock counts ticks, and each tick is one second. It never asks what time it is, which is also why tests
  can make it run fast.
- The clock stands still while the database answers, when the player pauses, and when the page is out of sight.
- Whoever starts a timer or a worker must also stop it. Next.js hides a page instead of removing it, so when
  the player leaves, the shift ends, and coming back starts a new one with a fresh database.

## Mistakes we made here

- `useEffect(() => element.scrollIntoView())` crashed the game. In newer browsers that call returns a promise.
  An effect may only return a clean-up function, and React tried to run the promise. Braces around it fix it.
- The numbers at the top fitted a small phone in every test, because in every test $0 was lost. With $235 lost,
  the pause button was pushed off the screen. Test with full data, not only with a fresh start.
- One test passed while the page had crashed. It checked every item in a list, and the list was empty. Check the
  length first.

## Check yourself

1. Why does the game send "Pay" twice itself instead of trusting the button that was pressed?
2. Why can the same seed with different actions end differently, and why is that fine?
3. What would go wrong if the clock kept running while the database was working?
4. Why can the unique index not cover the old orders?
