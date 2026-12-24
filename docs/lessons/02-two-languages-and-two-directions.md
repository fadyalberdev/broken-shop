# Lesson notes 02: two languages, two directions

Raw notes for the course. Everything here points at real code in this repository.

## HTML says what things are, CSS says how they look

- The product list is a real list (`<ul>`), each product is a real link (`<a>`), and the page has one
  `<h1>`. A screen reader and a keyboard understand the page without seeing it.
- `globals.css` holds the colours and the parts every page shares. `src/styles/` has one file for each
  kind of page.

## Layout: one grid, three shapes

`.shelf` (in `shop.css`) has two columns on a phone and four on a computer. Some products take two
columns, so the page has a rhythm. The change happens at `@media (min-width: 900px)`.

## Components

A component is a piece of page you can use again. `CameraParts` puts numbered pins on a photo. Two
product pages use it, each with its own photo and parts.

Most components run on the server and send finished HTML. Files that start with `"use client"` also
run in the browser, because they react to a press: `DayStory`, `ExposureTool`, `ShopShelf`.

## State: what the page remembers

`ExposureTool` remembers three numbers: the scene, the opening and the shutter. Everything else (the
needle, the brightness, the advice) is worked out from them each time, so the parts can never disagree.
The sum itself is in `lib/exposure.ts`, without any page around it, so it is easy to test.

`ShopShelf` keeps the chosen category in the address (`?category=film`) and not in memory. That is why
a link to only the films can be shared, and why the home page can open the shop on one shelf.

## Scenes that are played by scrolling

The home page goes through the lens of a camera into a lane, and then from dawn to night.

1. `.day` is a section six screens tall. Inside it, one screen has `position: sticky`, so it stays in
   place while the section scrolls past.
2. `pinnedProgress` turns the scroll position into a number from 0 to 1.
3. `DayStory` turns that number into positions: how large the photo is, how wide the lens is open,
   where the sun stands. `lib/day.ts` holds the timetable and is tested without any page.

Three rules keep it healthy:

- **The scroll is the only truth.** The "Night" button does not switch anything. It scrolls to the
  night, and the scene follows. Two sources would sooner or later disagree.
- **React is not asked sixty times a second.** Moving things are written straight to the elements.
  React only hears when the chosen light changes.
- **Some people get sick from movement.** With "reduce motion" switched on, the lane fades in and
  nothing flies towards them.

## One slow part must not stop the page

Names and prices come from the database, also on the home page. `ProductLabel` sits inside
`<Suspense>`: the page opens at once and the price arrives when the server answers. If the server is
down, the home page still opens, only without prices. A test turns the server off to prove it.

## Left-to-right and right-to-left

`<html lang="ar" dir="rtl">` turns the whole page around. It only works if the CSS never says "left"
or "right":

| Do not write | Write | Because |
| --- | --- | --- |
| `margin-left` | `margin-inline-start` | "start" is left in English and right in Arabic |
| `text-align: left` | `text-align: start` | same reason |
| `left: 0` | `inset-inline-start: 0` | same reason |

Things that do not turn around by themselves:

- **Photos.** They are never flipped, because a mirrored camera is a wrong camera. Marks that sit on a
  photo, like the pins, do use `left`: they belong to the photo and not to the text.
- **Line height.** Arabic letters have marks above and below, so lines need more room. See
  `.display:lang(ar)`.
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

## Which Arabic?

The first version was in formal Arabic. It was correct, and it sounded like a manual. A shop in Cairo
talks like Cairo, so every line was rewritten in Egyptian: "مش عارف محتاج إيه؟" and not "لست متأكدًا
مما تحتاجه؟". Camera words are the ones photographers use: شاتر، فوكس، ترايبود.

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
3. What would go wrong if the "Night" button changed the light without scrolling?
4. Why does a price stay the same when the seed runs again?
