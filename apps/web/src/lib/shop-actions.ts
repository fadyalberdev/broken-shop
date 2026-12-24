"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import type { Bug } from "./bugs";
import { isLanguage, type Language } from "./languages";
import { currentSandbox, rememberSandbox } from "./sandbox";
import { callShop, getOrder } from "./shop-api";

/** What went wrong, as a key for the dictionary. Null means it worked. */
export type Problem = "sold_out" | "too_many" | "unknown_coupon" | "failed" | null;
export type AddResult = { problem: Problem } | null;
export type CouponResult = { problem: Problem; code: string } | null;

export type PayResult = { problem: Problem; paid: boolean } | null;

type Change = { method: string; path: string; body?: unknown };

async function send(sandbox: string, { path, ...request }: Change): Promise<string | null> {
  const response = await callShop(path, { ...request, sandbox });
  if (response.ok) return null;
  const { detail } = await response.json();
  return typeof detail === "string" ? detail : "failed";
}

function explain(error: string | null): Problem {
  if (error === null) return null;
  if (error === "sold_out" || error === "too_many" || error === "unknown_coupon") return error;
  return "failed";
}

/** The API checks every value again: anyone can send a request without using our buttons. */
async function change(request: Change): Promise<Problem> {
  try {
    const sandbox = await currentSandbox();
    return explain(sandbox ? await send(sandbox, request) : "no_sandbox");
  } catch (error) {
    console.error(error);
    return "failed";
  } finally {
    refresh(); // also after a failure, so the page shows what is really in the bag
  }
}

/** Like `change`, but a visitor who has no private bag yet gets one first. */
async function changeOrOpen(request: Change): Promise<Problem> {
  try {
    const sandbox = await currentSandbox();
    let error = sandbox ? await send(sandbox, request) : "no_sandbox";
    if (error === "no_sandbox") {
      const response = await callShop("/sandboxes", { method: "POST" });
      if (!response.ok) return "failed";
      const { id } = await response.json();
      await rememberSandbox(id);
      error = await send(id, request);
    }
    return explain(error);
  } catch (error) {
    console.error(error);
    return "failed";
  } finally {
    refresh();
  }
}

export async function addToBag(slugs: string[]): Promise<AddResult> {
  return {
    problem: await changeOrOpen({ method: "POST", path: "/cart/items", body: { slugs } }),
  };
}

/** Plants a bug in this visitor's own shop, or takes it out again. */
export async function switchBug(bug: Bug, on: boolean): Promise<Problem> {
  const path = `/bugs/${encodeURIComponent(bug)}`;
  return changeOrOpen({ method: "PUT", path, body: { on } });
}

const itemPath = (slug: string) => `/cart/items/${encodeURIComponent(slug)}`;

export async function setQuantity(slug: string, quantity: number): Promise<Problem> {
  return change({ method: "PUT", path: itemPath(slug), body: { quantity } });
}

export async function removeFromBag(slug: string): Promise<Problem> {
  return change({ method: "DELETE", path: itemPath(slug) });
}

export async function applyCoupon(_: CouponResult, form: FormData): Promise<CouponResult> {
  const code = String(form.get("code") ?? "");
  const problem = await change({ method: "PUT", path: "/cart/coupon", body: { code } });
  return { problem, code: problem ? code : "" };
}

export async function removeCoupon(): Promise<void> {
  await change({ method: "DELETE", path: "/cart/coupon" });
}

/** Turns the bag into an order and goes to the page where it can be paid. */
export async function checkOut(language: Language): Promise<{ problem: Problem }> {
  let order: { id: number };
  try {
    const sandbox = await currentSandbox();
    const response = sandbox && (await callShop("/orders", { method: "POST", sandbox }));
    if (!response || !response.ok) {
      refresh();
      return { problem: "failed" };
    }
    order = await response.json();
  } catch (error) {
    console.error(error);
    return { problem: "failed" };
  }
  redirect(`/${isLanguage(language) ? language : "en"}/orders/${order.id}`);
}

export async function pay(order: number, attempt: number, form: FormData): Promise<PayResult> {
  const problem = await change({
    method: "POST",
    path: `/orders/${encodeURIComponent(order)}/pay`,
    body: { attempt, card: form.get("card") },
  });
  // Read again, and not guessed: the same press may have been answered before.
  const now = problem ? null : await getOrder(String(order), "en").catch(() => null);
  return { problem, paid: now?.paid ?? false };
}
