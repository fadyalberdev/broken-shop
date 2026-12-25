import { formatPrice } from "@/lib/money";

import type { Incident } from "./incident";

const money = (cents: string | number) => formatPrice(Number(cents), "en");

const setup = `
CREATE TABLE clock (now timestamp NOT NULL);
INSERT INTO clock VALUES ('2026-03-14 21:00');

CREATE TABLE customers (id int PRIMARY KEY, name text NOT NULL);
CREATE TABLE orders (
  id int PRIMARY KEY,
  customer_id int NOT NULL REFERENCES customers,
  product text NOT NULL,
  total_cents int NOT NULL,
  placed_at timestamp NOT NULL
);
CREATE TABLE payments (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id int NOT NULL REFERENCES orders,
  amount_cents int NOT NULL,
  taken_at timestamp NOT NULL,
  refunded_at timestamp
);
CREATE TABLE events (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id int REFERENCES orders,
  happened_at timestamp NOT NULL,
  what text NOT NULL
);
CREATE TABLE pay_page (button_locks boolean NOT NULL, note text NOT NULL);
INSERT INTO pay_page VALUES (false, '');

-- PLANTED BUG: nothing here asks whether the order is already paid.
CREATE FUNCTION pay(which int) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO events (order_id, happened_at, what) SELECT which, now, 'pay.asked' FROM clock;
  INSERT INTO payments (order_id, amount_cents, taken_at)
    SELECT id, total_cents, clock.now FROM orders, clock WHERE id = which
    ON CONFLICT DO NOTHING;
  INSERT INTO events (order_id, happened_at, what)
    SELECT which, now, CASE WHEN FOUND THEN 'pay.taken' ELSE 'pay.already_paid' END FROM clock;
END $$;

-- The second request comes from a slow connection as often as from a second press, so a locked
-- button or a note on the page cannot stop all of them.
CREATE FUNCTION sell(which int, name text, product text, cents int, twice boolean)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO customers VALUES (which, name);
  INSERT INTO orders SELECT which, which, product, cents, now FROM clock;
  PERFORM pay(which);
  IF twice THEN
    UPDATE clock SET now = now + interval '3 seconds';
    PERFORM pay(which);
  END IF;
END $$;

CREATE FUNCTION still_broken() RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE test_order int := (SELECT max(id) + 1 FROM orders);
BEGIN
  PERFORM sell(test_order, 'Test', 'Test', 100, true);
  RETURN (SELECT count(*) > 1 FROM payments WHERE order_id = test_order);
END $$;

CREATE FUNCTION people_owed() RETURNS int LANGUAGE sql AS $$
  SELECT count(*)::int FROM (
    SELECT order_id FROM payments WHERE refunded_at IS NULL GROUP BY order_id HAVING count(*) > 1
  ) AS charged_twice
$$;
`;

const EVENTS: Record<string, string> = {
  "pay.asked": "“Pay” arrived from the customer’s phone",
  "pay.taken": "Shop took the money",
  "pay.already_paid": "Shop said no: already paid",
};

export const doubleCharge: Incident = {
  title: "Kadr is charging people twice",
  story:
    "It’s nine at night and you are the one on call at a small camera shop. Customers are writing in, and they are not happy. Find out what is going wrong, stop it, put it right and answer them.",
  // The real shelf of the shop.
  products: [
    { name: "Halcyon 35", cents: 28900 },
    { name: "Meridian SLR", cents: 41900 },
    { name: "Meridian 50mm lens", cents: 16500 },
    { name: "Lumen meter", cents: 9500 },
    { name: "Postcard instant", cents: 14900 },
    { name: "Meridian 135mm lens", cents: 23500 },
    { name: "Canvas Carry bag", cents: 11900 },
    { name: "Stilt tripod", cents: 13900 },
  ],
  writers: [
    {
      name: "Nour",
      letter: (product, price) =>
        `Hi, I bought one ${product} and my card shows ${price} twice. I only want one. Can you check please?`,
    },
    { name: "Omar", letter: (_, price) => `One order. Two payments of ${price}. Why?` },
    {
      name: "Salma",
      letter: (_, price) =>
        `The page just sat there after I pressed Pay, so I pressed it again. Now ${price} is gone from my card two times. Was that my fault?`,
    },
    {
      name: "Karim",
      letter: (_, price) =>
        `I’m not angry, only confused. ${price}, and then ${price} again a moment later.`,
    },
    {
      name: "Hana",
      letter: (product) =>
        `The ${product} is a present for my brother and I have now paid for it twice. What is going on?`,
    },
    {
      name: "Youssef",
      letter: (_, price) =>
        `My bank sent me two messages, both for ${price}. Is your shop safe to use?`,
    },
    {
      name: "Layla",
      letter: (_, price) =>
        `Internet is slow here tonight. I pressed Pay, nothing happened, I pressed again. Two payments of ${price}!`,
    },
    {
      name: "Tarek",
      letter: (product, price) =>
        `Ordered the ${product}. Charged ${price}. Charged ${price}. I’d like one of those back.`,
    },
    {
      name: "Mariam",
      letter: (_, price) =>
        `I can’t cover ${price} twice this month. Please fix this as soon as you can.`,
    },
    {
      name: "Ziad",
      letter: (product) =>
        `First time buying from you and I paid double for the ${product}. Not a great start.`,
    },
  ],
  quiet: ["Dina", "Adel", "Farah", "Sami", "Rana", "Nader"],
  setup,
  readingHint: "Different people, different cameras, the same complaint. Is it them, or is it us?",
  checks: [
    {
      id: "order",
      question: (name) => `What did ${name} order?`,
      sql: `SELECT id, product, total_cents, to_char(placed_at, 'FMHH12:MI') AS at
            FROM orders WHERE id = $1`,
      lines: (rows) =>
        rows.map(({ id, product, total_cents, at }) => ({
          text: `Order ${id}: ${product}, ${money(total_cents)}`,
          note: `${at} pm`,
        })),
      finding: (_, name) => `One order. ${name} did not buy two by mistake.`,
    },
    {
      id: "payments",
      question: (name) => `What did ${name} pay?`,
      sql: `SELECT amount_cents, to_char(taken_at, 'FMHH12:MI:SS') AS at, refunded_at IS NOT NULL AS refunded
            FROM payments WHERE order_id = $1 ORDER BY id`,
      lines: (rows) =>
        rows.map(({ amount_cents, at, refunded }, index) => ({
          text: `Payment ${index + 1}: ${money(amount_cents)}${refunded ? ", sent back" : ""}`,
          note: `${at} pm`,
          marked: index > 0,
        })),
      finding: (_, name) =>
        `${name} is right. We took the money twice for one order, 3 seconds apart.`,
    },
    {
      id: "log",
      question: (name) => `What happened when ${name} paid?`,
      sql: `SELECT what, to_char(happened_at, 'FMHH12:MI:SS') AS at
            FROM events WHERE order_id = $1 ORDER BY id`,
      lines: (rows) =>
        rows.map(({ what, at }, index) => ({
          text: EVENTS[what],
          note: `${at} pm`,
          marked: index === rows.length - 1,
        })),
      finding: () =>
        "“Pay” arrived twice, and the shop took the money both times. It never asked: is this order already paid?",
    },
    {
      id: "others",
      question: (name) => `Is it only ${name}?`,
      sql: `SELECT orders.id, name, count(payments.id)::int AS times
            FROM orders
            JOIN customers ON customers.id = customer_id
            LEFT JOIN payments ON order_id = orders.id
            WHERE $1::int IS NOT NULL
            GROUP BY orders.id, name ORDER BY orders.id DESC`,
      lines: (rows) =>
        rows.map(({ id, name, times }) => ({
          text: `${name}, order ${id}`,
          note: times === 1 ? "charged once" : "charged twice",
          marked: Number(times) > 1,
        })),
      finding: (rows) => {
        const twice = rows.filter(({ times }) => Number(times) > 1).length;
        return `No. ${twice} of tonight’s ${rows.length} orders were charged twice, and there could be more.`;
      },
    },
  ],
  fixes: [
    {
      id: "refund",
      name: "Send the extra money back",
      what: "Everyone who was charged twice gets the second payment back.",
      sql: `UPDATE payments SET refunded_at = clock.now FROM clock
            WHERE refunded_at IS NULL AND EXISTS (
              SELECT FROM payments AS earlier
              WHERE earlier.order_id = payments.order_id AND earlier.id < payments.id
                AND earlier.refunded_at IS NULL
            )`,
      after: "The extra payments are on their way back to the customers.",
    },
    {
      id: "rule",
      name: "One order, one payment",
      what: "The shop refuses to take money for an order that is already paid.",
      // Old orders keep their double payments, so the rule can only cover the orders that come next.
      sql: `DO $$ BEGIN
              IF to_regclass('one_payment_per_order') IS NULL THEN
                EXECUTE format(
                  'CREATE UNIQUE INDEX one_payment_per_order ON payments (order_id) WHERE order_id > %s',
                  (SELECT max(id) FROM orders)
                );
              END IF;
            END $$`,
      after: "The rule is in place for every new order. It cannot undo what already happened.",
    },
    {
      id: "lock",
      name: "Lock the Pay button",
      what: "After the first press, the button on the page stops working.",
      sql: "UPDATE pay_page SET button_locks = true",
      after:
        "Nobody can press twice now. But on a slow connection a phone sends the same payment again by itself, without any press.",
    },
    {
      id: "note",
      name: "Put up a note",
      what: "“Please press Pay only once”, in big letters next to the button.",
      sql: "UPDATE pay_page SET note = 'Please press Pay only once'",
      after: "The note is up. People in a hurry do not read notes, and phones never do.",
    },
    {
      id: "restart",
      name: "Restart the shop",
      what: "Turn the server off and on again.",
      sql: "SELECT 1",
      after: "The shop is back, and it does exactly what it did before.",
    },
  ],
  broken: "We bought something and sent “Pay” twice. We were charged twice.",
  stopped: "We bought something and sent “Pay” twice. We were charged once.",
  replies: [
    {
      id: "clear",
      text: "We charged you twice for one order. That was our mistake, not yours. The second payment is on its way back and your bank should show it within a few days. We also fixed the cause.",
      good: true,
      verdict: "Good reply",
      why: "It says what happened, whose mistake it was, where the money is and that it is fixed.",
    },
    {
      id: "polite",
      text: "We are so sorry for any inconvenience! Your happiness means everything to us. Our team is looking into your case and will get back to you as soon as possible. Thank you for your patience.",
      good: false,
      verdict: "Kind, but empty",
      why: "It is polite, but nobody learns whether they get their money back. They will all write again.",
    },
    {
      id: "promise",
      text: "Good news, the money is back in your account already! This happens when Pay is pressed two times, so next time please press it once and wait for the page to finish loading.",
      good: false,
      verdict: "Not true",
      why: "A bank needs days to show the money, so this promise breaks today. It also blames the customer for our mistake.",
    },
  ],
  missed: ({ moments, customers, reply }) => {
    const notes: string[] = [];
    const fixes = moments.filter((moment) => moment.what === "fix");
    const firstStop = fixes.find(({ stopped }) => stopped);
    const late = customers.filter(({ wroteAt }) => wroteAt > 0).length;
    if (!moments.some((moment) => moment.what === "check" && moment.id === "log"))
      notes.push("You never looked at the moment of paying. That is where the cause was.");
    if (fixes[0]?.id === "refund")
      notes.push(
        "You sent money back while the shop was still charging people twice. Stop the cause first, then repair.",
      );
    if (fixes.some(({ id }) => id === "lock"))
      notes.push(
        "Locking the button helps, but the page can be passed by. A rule belongs where the money is taken.",
      );
    if (late > 0 && firstStop)
      notes.push(
        `${late} more ${late === 1 ? "person was" : "people were"} charged twice before you stopped the cause.`,
      );
    if (reply !== "clear")
      notes.push("The best reply says what happened, whose mistake it was and where the money is.");
    return notes;
  },
};
