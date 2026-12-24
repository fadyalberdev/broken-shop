"use client";

import Link from "next/link";
import { useActionState } from "react";

import { addToBag } from "@/lib/bag-actions";
import type { Words } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";

type Props = { slugs: string[]; language: Language; words: Words["bag"] };

/** A real form, so it also works in the moment before the page's scripts have loaded. */
function useAddToBag(slugs: string[]) {
  return useActionState(() => addToBag(slugs), null);
}

export function AddToBag({
  slugs,
  language,
  words,
  label,
  className,
}: Props & { label: string; className: string }) {
  const [result, add, pending] = useAddToBag(slugs);
  return (
    <form action={add} className="add-to-bag">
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
  const [result, add, pending] = useAddToBag(slugs);
  const added = result && !result.problem;
  return (
    <form action={add} className="quick-add">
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
