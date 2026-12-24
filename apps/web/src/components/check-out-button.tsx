"use client";

import { useActionState } from "react";

import type { Words } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { checkOut } from "@/lib/shop-actions";

export function CheckOutButton({ language, words }: { language: Language; words: Words["bag"] }) {
  const [result, action, pending] = useActionState(() => checkOut(language), null);
  return (
    <form
      action={action}
      onSubmit={(event) => pending && event.preventDefault()}
      className="check-out"
    >
      <button type="submit" className="button button-ink" aria-busy={pending}>
        {words.checkOut}
      </button>
      <p role="status">{result?.problem && words.problems[result.problem]}</p>
    </form>
  );
}
