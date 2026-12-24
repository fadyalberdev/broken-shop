"use client";

import { useOptimistic, useState, useTransition, type ReactNode } from "react";

import { removeFromBag, setQuantity, type Problem } from "@/lib/shop-actions";
import type { Words } from "@/lib/dictionaries";

const QUANTITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9]; // the API and the database refuse more

type Props = {
  slug: string;
  name: string;
  quantity: number;
  soldOut: boolean;
  words: Words["bag"];
  children: ReactNode;
};

export function BagLine({ slug, name, quantity, soldOut, words, children }: Props) {
  // Shows the choice at once. If the server says no, the old number comes back by itself.
  const [shown, show] = useOptimistic(quantity);
  const [problem, setProblem] = useState<Problem>(null);
  const [pending, start] = useTransition();

  function choose(next: number) {
    start(async () => {
      show(next);
      setProblem(await setQuantity(slug, next));
    });
  }

  function remove() {
    start(async () => {
      const failed = await removeFromBag(slug);
      setProblem(failed);
      // The button is about to disappear, and the keyboard must not get lost with it.
      if (!failed) document.getElementById("bag-title")?.focus();
    });
  }

  return (
    <li className="bag-line" aria-busy={pending}>
      {children}
      <div className="bag-line-actions">
        {!soldOut && (
          <label>
            <span aria-hidden="true">{words.quantity}</span>
            <select
              aria-label={`${words.quantity}: ${name}`}
              value={shown}
              onChange={(event) => choose(Number(event.target.value))}
            >
              {QUANTITIES.map((number) => (
                <option key={number}>{number}</option>
              ))}
            </select>
          </label>
        )}
        <button type="button" onClick={remove} aria-label={`${words.remove} ${name}`}>
          {words.remove}
        </button>
      </div>
      <p role="status">{problem && words.problems[problem]}</p>
    </li>
  );
}
