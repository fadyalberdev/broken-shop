"use client";

import { useActionState } from "react";

import { applyCoupon } from "@/lib/shop-actions";
import type { Words } from "@/lib/dictionaries";

export function CouponForm({ words }: { words: Words["bag"] }) {
  const [result, apply, pending] = useActionState(applyCoupon, null);
  return (
    <form action={apply} className="coupon">
      <label htmlFor="coupon">{words.couponLabel}</label>
      <div>
        {/* Codes are Latin letters, also on the Arabic page. */}
        <input
          id="coupon"
          name="code"
          dir="ltr"
          required
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          defaultValue={result?.code}
          aria-invalid={!!result?.problem}
          aria-describedby="coupon-note"
        />
        <button type="submit" className="button button-ink" aria-busy={pending}>
          {words.apply}
        </button>
      </div>
      <p id="coupon-note" role="status">
        {result?.problem ? words.problems[result.problem] : words.couponHint}
      </p>
    </form>
  );
}
