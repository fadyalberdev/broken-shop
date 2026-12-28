import Link from "next/link";
import { useEffect, useRef } from "react";

import { formatPrice } from "@/lib/money";
import type { Game, Moment } from "@/on-call/game";
import type { Incident } from "@/on-call/incident";
import { scoreReply } from "@/on-call/reply-score";
import { clock, words } from "@/on-call/words";

import { AnswerScore } from "./answer-score";

/** People who wrote at the same moment share one line. */
function storyOf(game: Game, incident: Incident) {
  const first = game.customers[0].name;
  const say = (moment: Exclude<Moment, { what: "wrote" }>) => {
    switch (moment.what) {
      case "left":
        return words.moments.left(moment.name);
      case "check":
        return words.moments.checked(
          incident.checks.find(({ id }) => id === moment.id)!.question(first),
        );
      case "fix":
        return words.moments.fixed(incident.fixes.find(({ id }) => id === moment.id)!.name);
      case "solved":
        return words.moments.solved;
      case "reply":
        return words.moments.answered;
    }
  };
  const together = game.moments.filter(({ at, what }) => what === "wrote" && at === 0);
  const names = new Intl.ListFormat("en").format(
    together.map((moment) => ("name" in moment ? moment.name : "")),
  );
  return [
    { at: 0, text: words.moments.wrote(names), solved: false },
    ...game.moments
      .filter((moment) => !together.includes(moment))
      .map((moment) => ({
        at: moment.at,
        text: moment.what === "wrote" ? words.moments.wrote(moment.name) : say(moment),
        solved: moment.what === "solved",
      })),
  ];
}

export function EndCard({
  incident,
  game,
  reply,
  seed,
  shopLink,
  onAgain,
  onSame,
}: {
  incident: Incident;
  game: Game;
  reply: string;
  seed: number;
  shopLink: string;
  onAgain: () => void;
  onSame: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, []);
  const result = scoreReply(incident.answer, reply);
  const { score, outOf, mistakes } = result;
  const missed = incident.missed(game);
  return (
    <div className="wrap shift-end">
      <div className="end-card">
        <p>
          {words.name}: {words.end.night(seed)}
        </p>
        <h1 ref={heading} tabIndex={-1} className="display">
          {words.end.title(clock(game.solvedAt!))}
        </h1>
        <ul className="end-facts">
          <li>{words.end.left(game.left)}</li>
          {game.lostCents > 0 && <li>{words.end.lost(formatPrice(game.lostCents, "en"))}</li>}
          <li>{words.end.answer(score, outOf)}</li>
        </ul>
        <p>{words.end.verdict(score, outOf, mistakes.length)}</p>
        <div className="end-buttons">
          <button type="button" className="button button-ink" onClick={onAgain}>
            {words.end.again}
          </button>
          <button type="button" className="button button-line" onClick={onSame}>
            {words.end.same}
          </button>
        </div>
        <Link href={shopLink}>{words.backToShop}</Link>
      </div>
      <div className="end-notes">
        <AnswerScore reply={reply} result={result} />
        <section>
          <h2 className="display">{words.end.missed}</h2>
          {missed.length === 0 ? (
            <p>{score === outOf ? words.end.nothingMissed : words.end.onlyAnswer}</p>
          ) : (
            <ul>
              {missed.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="display">{words.end.timeline}</h2>
          <ol className="end-timeline">
            {storyOf(game, incident).map(({ at, text, solved }, index) => (
              <li key={index} data-solved={solved}>
                <span>{clock(at)}</span> {text}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
