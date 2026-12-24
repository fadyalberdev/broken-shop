"use client";

import { useActionState, useRef } from "react";

import type { Words } from "@/lib/dictionaries";
import { pay, type PayResult } from "@/lib/shop-actions";

type Props = {
  order: number;
  attempt: number;
  refused: boolean;
  payLabel: string;
  doubleCharge: boolean;
  words: Words;
};

/** There is nowhere to type a card number, so nobody can give us a real one by mistake. */
export function PayForm({
  order,
  attempt,
  refused,
  payLabel,
  doubleCharge,
  words: { bag, order: words },
}: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [result, action, pending] = useActionState(async (_: PayResult, form: FormData) => {
    // Found through the form: an earlier order may still be in the page, hidden by Next.js.
    const title = formRef.current?.closest(".bag-page")?.querySelector("h1");
    const answer = await pay(order, attempt, form);
    if (answer?.paid) title?.focus();
    return answer;
  }, null);
  // PLANTED BUG: with `doubleCharge` the page neither shows that it is busy nor stops a second press.
  const busy = pending && !doubleCharge;
  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={(event) => busy && event.preventDefault()}
      className="pay-form"
    >
      <p className="practice-note">{words.practice}</p>
      <fieldset>
        <legend>{words.chooseCard}</legend>
        {(["works", "refused"] as const).map((card) => (
          <label key={card}>
            <input type="radio" name="card" value={card} defaultChecked={card === "works"} />
            <span>
              <b>{words.cards[card].name}</b>
              {words.cards[card].text}
            </span>
          </label>
        ))}
      </fieldset>
      <p role="status" className="pay-status">
        {result?.problem
          ? { ...bag.problems, sold_out: words.soldOut }[result.problem]
          : refused && !pending && words.refused}
      </p>
      <button type="submit" className="button button-ink" aria-busy={busy}>
        {payLabel}
      </button>
    </form>
  );
}
