import type { Records } from "./records";
import type { Answer } from "./records.worker";

type Ask = Pick<Records, "open" | "sell" | "look" | "fix"> & { close: () => void };

/** Talks to the database, which runs beside the page so that the page never freezes. */
export function startRecords(): Ask {
  const worker = new Worker(new URL("./records.worker.ts", import.meta.url), { type: "module" });
  const waiting = new Map<
    number,
    { resolve: (value: never) => void; reject: (e: Error) => void }
  >();
  let count = 0;

  const failAll = (reason: string) => {
    for (const { reject } of waiting.values()) reject(new Error(reason));
    waiting.clear();
  };
  worker.onerror = (event) => failAll(event.message || "the database did not start");
  worker.onmessage = ({ data }: MessageEvent<Answer>) => {
    const question = waiting.get(data.id);
    waiting.delete(data.id);
    if ("error" in data) question?.reject(new Error(data.error));
    else question?.resolve(data.result as never);
  };

  const ask =
    (name: string) =>
    <T>(...values: unknown[]) =>
      new Promise<T>((resolve, reject) => {
        waiting.set(++count, { resolve, reject });
        worker.postMessage({ id: count, name, values });
      });
  return {
    open: ask("open"),
    sell: ask("sell"),
    look: ask("look"),
    fix: ask("fix"),
    close: () => {
      worker.terminate();
      failAll("closed");
    },
  };
}
