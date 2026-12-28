# 07: A score that can explain itself

In On-Call the player answers the customers: with a ready answer, or in their own words. Both go through the
same function, `scoreReply(rules, text)`, and get a score out of 10.

## Why not ask an AI?

An AI could read the answer, but it might give 7 today and 8 tomorrow, it costs money, and it cannot prove its
reasons. Our rules only look for phrases. The same text always gets the same score, and each point can show the
player's own words that earned it. The price: a good sentence in words we never thought of can be missed. That
is why every missed point shows a sentence that would have counted.

## Facts and claims

| The answer must say | Points | The answer must not say | Points |
|---|---|---|---|
| what happened | 2 | the money is there already | -4 |
| that it was our mistake | 2 | that the customer did it | -4 |
| that the extra money is going back | 3 | that it was not us | -4 |
| how long it takes | 1 | send us your card details | -4 |
| that the cause is gone | 2 | | |

The score never goes below 0. Politeness is worth nothing by itself: "We are sorry for any inconvenience"
tells nobody where their money is.

## How a sentence is read

```mermaid
flowchart LR
    A["We’ve charged you 2 times!"] --> B[Make it plain<br/>weve charged you twice]
    B --> C[Find a phrase<br/>charged … twice]
    C --> D{Is it meant?<br/>not, if, a question}
    D -->|yes| E[Points, with a quote]
    D -->|no| F[Keep looking]
```

1. **Make it plain.** Small letters, no punctuation, "2 times" becomes "twice", small typing mistakes in the
   important words are repaired. "chraged" becomes "charged", but "changed" stays: another letter is another word.
2. **Find a phrase.** `charged … twice` is turned into a **regular expression**, a pattern for text. The `…`
   stands for up to six words.
3. **Ask whether it is meant.** "We did *not* charge you twice" and "*if* we charged you twice" contain the
   phrase but do not say it. So we look for a "not" or an "if" shortly before it, and for a "not" inside it.

## Test tables

`double-charge.samples.ts` is a list: a reply, and the score a fair person would give. One test runs over all
of them. The scores were chosen **before** the rules were written.

The first list passed at once, and that proved little, because the same head had written both the replies and the
rules. So we wrote a second list in very different words. It found real mistakes:

| Reply | What went wrong |
|---|---|
| "You'll see the money back on your card by Friday" | punished as a false promise |
| "The second payment is not coming back" | paid as good news |
| "My bad" | not understood |

The rules were repaired and the replies stayed in the list, so the same mistakes cannot return.

## Try it yourself

1. Write an answer that a kind person would call good and the game would not. Add it to the samples, see the test
   fail, then add the phrase that makes it pass.
2. Why does "Next time please press only once" cost points, although it is polite?
3. What could go wrong if `…` stood for thirty words instead of six?
