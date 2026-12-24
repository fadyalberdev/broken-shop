"use client";

import { useId, useState, useTransition } from "react";

import type { Bug } from "@/lib/bugs";
import type { Words } from "@/lib/dictionaries";
import { switchBug, type Problem } from "@/lib/shop-actions";

export function BugSwitch({
  bug,
  on,
  words: { bugs, bag },
}: {
  bug: Bug;
  on: boolean;
  words: Words;
}) {
  const id = useId();
  const [problem, setProblem] = useState<Problem>(null);
  const [pending, start] = useTransition();
  const { name, what, see } = bugs.list[bug];
  return (
    <li className="bug-card" data-on={on}>
      <div>
        <h2 id={id} className="display">
          {name}
        </h2>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby={id}
          aria-busy={pending}
          onClick={() => !pending && start(async () => setProblem(await switchBug(bug, !on)))}
        >
          <i aria-hidden="true" />
          {on ? bugs.on : bugs.off}
        </button>
      </div>
      <p>{what}</p>
      <p>
        <b>{bugs.howToSee}</b> {see}
      </p>
      <p role="status">{problem && bag.problems[problem]}</p>
    </li>
  );
}
