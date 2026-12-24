# 05: Bugs with a switch

Three bugs are planted in the shop. A visitor can switch each one on for themselves, see what it does, and
switch it off again. In the code they are marked `PLANTED BUG`.

## A feature switch

A feature switch is an `if` around some behaviour, with the answer stored as data. The behaviour changes
without a new release.

```mermaid
flowchart LR
    V[Visitor] -->|sandbox id| A[API]
    A --> Q{is the bug in<br/>this sandbox's list?}
    Q -->|no, the default| R[correct way]
    Q -->|yes| B[broken way]
```

Where the answer is stored decides who is affected:

| Stored in | Who gets the bug |
|---|---|
| A setting of the server | Everyone |
| The address, like `?bug=1` | Everyone who opens a shared link, without knowing |
| The visitor's own sandbox | Only the person who pressed the switch |

We use the last one. A red strip on every page also says which bug is on, so nobody has to wonder.

## Why these bugs happen in real shops

**Double charge.** The server treats every request as something new. The correct way uses the attempt number
from lesson 04. With the bug on, the API ignores it and counts the payments itself, and the page no longer
stops a second press. Both guards have to fail: with only the page broken, the API would still save us.

**Repeated coupon.** The correct way always starts from the full price: 10% off of $42 is $37.80, however
often the bag was edited. The bug starts from the last result: $37.80 becomes $34.02, then $30.62. When you
can work something out from the source, do not keep changing a stored answer.

**Broken Arabic checkout.** Somebody wrote the page while looking at English only:

| Mistake | Written as | Should be |
|---|---|---|
| Text on the wrong side | `text-align: left` | `start`, or nothing |
| Back arrow points the wrong way | the picture as it was drawn | mirrored with `:dir(rtl)` |
| Words cut off | a fixed width that fits the English words | let the text decide |
| Minus sign after the number | plain text | hidden marks that hold the sign and the number together |

The minus sign is the sneaky one. It has no direction of its own, so in Arabic the browser puts it on the
other side. RTL X-ray will look for exactly these mistakes.

## Tests that prove a bug

Each bug has one check that runs twice, with the switch off and on:

| Check | Off | On |
|---|---|---|
| Press "Pay" twice for a $14 film | charged $14 | charged $28 |
| Use the coupon, then ask for three films | $37.80 | $34.02 |
| Look at the Arabic checkout | no mistakes | exactly the four above |

Why not only say "it must fail when the bug is on"? Because a test can fail for many reasons: a button was
renamed, the server was slow. Then the test would be happy and prove nothing. So we write down the exact
damage we expect.

The page check measures what a reader sees: where the letters really are on the screen. It does not ask which
styles are used, because there are many ways to write the same mistake.

The older tests also have to pass without changes while the switches are off. That proves the shop itself was
not broken while planting the bugs.

## Quiz ideas

1. What would happen if the switch was stored in a setting of the server?
2. With the coupon bug on, why does switching it off repair the total at once?
3. Why does the double charge need two guards to fail?
4. A test passes with the bug on **and** with the bug off. What does that tell you?
