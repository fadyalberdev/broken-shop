# Lesson notes 02: two languages, two directions

Raw notes for the course. Everything here points at real code in this repository.

## HTML says what things are, CSS says how they look

- The product list is a real list (`<ul>`), each product is a real link (`<a>`), and the page has one
  `<h1>`. A screen reader and a keyboard understand the page without seeing it.
- `globals.css` holds the colours, type sizes and the grid. Look for `.contact-sheet`.

## Layout: one grid, three shapes

`.contact-sheet` has one column on a phone, two on a tablet and three on a computer. The first product
takes two columns and two rows on a computer. The change happens at `@media (min-width: …)`.

## Components

A component is a piece of page you can use again. `ProductPhoto` is used on the list and on the
product page. It also decides what to show when a photo does not exist, so no page has to.

## Left-to-right and right-to-left

`<html lang="ar" dir="rtl">` turns the whole page around. It only works if the CSS never says "left"
or "right":

| Do not write | Write | Because |
| --- | --- | --- |
| `margin-left` | `margin-inline-start` | "start" is left in English and right in Arabic |
| `text-align: left` | `text-align: start` | same reason |
| `left: 0` | `inset-inline-start: 0` | same reason |

Things that do not turn around by themselves:

- **Arrows.** The back arrow is flipped with `rtl:-scale-x-100`. The camera photos are not flipped.
- **Letter spacing.** Arabic letters join, so it must be 0. See `.headline:lang(ar)`.
- **Sizes like 4×5.** The `×` has no direction of its own, so in Arabic text the browser showed `5×4`,
  a different size. Two invisible characters in `seed.py` keep the order. We found this by looking at
  the screenshot, then wrote a test for it.

## How the language is chosen and kept

```mermaid
flowchart TD
    A[Visitor opens an address] --> B{Does it start with /en or /ar?}
    B -- yes --> C[Show that language and remember it in a cookie]
    B -- no --> D{Is there a cookie?}
    D -- yes --> E[Send them to the remembered language]
    D -- no --> F{Does the browser ask for Arabic or English?}
    F -- yes --> G[Send them to that one]
    F -- no --> H[Send them to English]
```

- `proxy.ts` does this before any page is built. `chooseLanguage` in `languages.ts` holds the rule, and
  it is a plain function, so it is easy to test.
- The language is part of the address. A shared link opens in the same language for everyone.

## Never half translated

- `dictionaries.ts` has every label twice. If a label is missing in Arabic, the code does not compile.
- `products` has `name_en` and `name_ar`, and neither may be empty of its own language (tested).

## Changing a table that already has data

The online table already had one product. The migration renames the English columns, so nothing is
lost, and gives the new columns a temporary value. The seed then writes the real words but never
touches a price. `test_the_live_product_survives_the_move_to_two_languages` proves it.

## A bug the tests caught

The language switch needs to know the current page. For a moment it did not, and showed a link to the
home page. A fast click lost the product. Now there is no link until the right one is known.

## Quiz ideas

1. Why is `margin-left` a bug waiting to happen here?
2. Where would you add a third language, and what would the compiler tell you?
3. Why does a price stay the same when the seed runs again?
