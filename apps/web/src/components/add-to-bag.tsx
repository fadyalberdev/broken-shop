"use client";

import Link from "next/link";
import { useActionState, type FormEvent } from "react";

import { addToBag } from "@/lib/shop-actions";
import type { Words } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";

type Props = { slugs: string[]; language: Language; words: Words["bag"] };

/** A real form, so it also works in the moment before the page's scripts have loaded. */
function useAddToBag(slugs: string[]) {
  const [result, action, pending] = useActionState(() => addToBag(slugs), null);
  // While a slow server is still busy with the first tap, a second one is only impatience.
  const onSubmit = (event: FormEvent) => {
    if (pending) event.preventDefault();
  };
  return { result, pending, form: { action, onSubmit } };
}

export function AddToBag({
  slugs,
  language,
  words,
  label,
  className,
}: Props & { label: string; className: string }) {
  const { result, pending, form } = useAddToBag(slugs);
  return (
    <form {...form} className="add-to-bag">
      <button type="submit" className={`button ${className}`} aria-busy={pending}>
        {label}
      </button>
      <p role="status">
        {result &&
          (result.problem ? (
            words.problems[result.problem]
          ) : (
            <>
              {words.added} <Link href={`/${language}/bag`}>{words.see}</Link>
            </>
          ))}
      </p>
    </form>
  );
}

/** The small button on a product card. */
export function QuickAdd({ slugs, words, name }: Omit<Props, "language"> & { name: string }) {
  const { result, pending, form } = useAddToBag(slugs);
  const added = result && !result.problem;
  return (
    <form {...form} className="quick-add">
      <button
        type="submit"
        aria-label={words.addNamed.replace("{name}", name)}
        aria-busy={pending}
        data-added={added}
      >
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path d={added ? "M3 11l5 5L17 5" : "M10 2v16M2 10h16"} />
        </svg>
      </button>
      <p role="status" className={result?.problem ? undefined : "sr-only"}>
        {result && (result.problem ? words.problems[result.problem] : words.added)}
      </p>
    </form>
  );
}
