import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";

/** The second line only appears after a few seconds, when the server is probably asleep. */
export function WakingUp({ language }: { language: Language }) {
  const words = dictionaries[language];
  return (
    <div role="status" className="min-h-[60vh] py-8">
      <p>{words.loading}</p>
      <p className="appear-late mt-2 text-sm text-ink-soft">{words.wakingUp}</p>
    </div>
  );
}
