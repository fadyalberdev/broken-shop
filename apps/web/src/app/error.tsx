"use client";

import { useEffect } from "react";

export default function ShopError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-xl px-6 py-16">
      <h1 className="text-2xl font-semibold">We can&apos;t reach the shop right now</h1>
      <p className="mt-2">The server did not answer. Please try again in a moment.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 rounded border px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Try again
      </button>
    </main>
  );
}
