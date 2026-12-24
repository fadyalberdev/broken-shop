"use server";

import { refresh } from "next/cache";

import { currentSandbox, rememberSandbox } from "./sandbox";
import { callShop } from "./shop-api";

/** What went wrong, as a key for the dictionary. Null means it worked. */
export type Problem = "sold_out" | "too_many" | "unknown_coupon" | "failed" | null;
export type AddResult = { problem: Problem } | null;
export type CouponResult = { problem: Problem; code: string } | null;

type Change = { method: string; path: string; body?: unknown };

async function send(sandbox: string, { path, ...request }: Change): Promise<string | null> {
  const response = await callShop(`/cart${path}`, { ...request, sandbox });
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

/** The first thing a visitor adds also opens their private bag. */
export async function addToBag(slugs: string[]): Promise<AddResult> {
  const request = { method: "POST", path: "/items", body: { slugs } };
  try {
    const sandbox = await currentSandbox();
    let error = sandbox ? await send(sandbox, request) : "no_sandbox";
    if (error === "no_sandbox") {
      const response = await callShop("/sandboxes", { method: "POST" });
      if (!response.ok) return { problem: "failed" };
      const { id } = await response.json();
      await rememberSandbox(id);
      error = await send(id, request);
    }
    return { problem: explain(error) };
  } catch (error) {
    console.error(error);
    return { problem: "failed" };
  } finally {
    refresh();
  }
}

const itemPath = (slug: string) => `/items/${encodeURIComponent(slug)}`;

export async function setQuantity(slug: string, quantity: number): Promise<Problem> {
  return change({ method: "PUT", path: itemPath(slug), body: { quantity } });
}

export async function removeFromBag(slug: string): Promise<Problem> {
  return change({ method: "DELETE", path: itemPath(slug) });
}

export async function applyCoupon(_: CouponResult, form: FormData): Promise<CouponResult> {
  const code = String(form.get("code") ?? "");
  const problem = await change({ method: "PUT", path: "/coupon", body: { code } });
  return { problem, code: problem ? code : "" };
}

export async function removeCoupon(): Promise<void> {
  await change({ method: "DELETE", path: "/coupon" });
}
