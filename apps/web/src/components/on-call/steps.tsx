import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Game } from "@/on-call/game";
import type { Finding, Incident } from "@/on-call/incident";
import { words } from "@/on-call/words";

/** On a phone a new answer can land below the edge of the screen, where nobody would see it. */
function Arrival({ className = "", children }: { className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // In braces: newer browsers return a promise here, and React would take it for a clean-up.
    box.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <div ref={box} className={`arrival ${className}`}>
      {children}
    </div>
  );
}

export function LookStep({
  incident,
  name,
  findings,
  busy,
  onCheck,
  onNext,
}: {
  incident: Incident;
  name: string;
  findings: Record<string, Finding>;
  busy: boolean;
  onCheck: (id: string) => void;
  onNext: () => void;
}) {
  return (
    <>
      <p className="lead">{words.look.text}</p>
      <ul className="checks">
        {incident.checks.map(({ id, question }) => {
          const answer = findings[id];
          return (
            <li key={id}>
              <button
                type="button"
                className="check"
                aria-expanded={!!answer}
                aria-busy={busy}
                onClick={() => !answer && onCheck(id)}
              >
                {question(name)}
              </button>
              <div role="status">
                {answer && (
                  <Arrival className="receipt">
                    <ul>
                      {answer.lines.map(({ text, note, marked }, index) => (
                        <li key={index} className={marked ? "corners" : undefined}>
                          <span>{text}</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                    <p>{answer.finding}</p>
                  </Arrival>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {Object.keys(findings).length > 0 && (
        <div className="shift-next">
          <button type="button" className="button button-sun" onClick={onNext}>
            {words.look.next}
          </button>
        </div>
      )}
    </>
  );
}

export function FixStep({
  incident,
  order,
  game,
  busy,
  onFix,
  onNext,
}: {
  incident: Incident;
  order: string[];
  game: Game;
  busy: boolean;
  onFix: (id: string) => void;
  onNext: () => void;
}) {
  const { stopped, owed, moments } = game;
  const solved = game.solvedAt !== undefined;
  const tried = moments.filter((moment) => moment.what === "fix");
  const verdict = solved
    ? words.fix.solved
    : stopped
      ? words.fix.onlyCause
      : owed === 0 && words.fix.onlyDamage;
  return (
    <>
      <p className="lead">{words.fix.text}</p>
      <dl className="lamps">
        <div data-good={stopped}>
          <dt>{words.fix.cause}</dt>
          <dd>{stopped ? words.fix.causeOff : words.fix.causeOn}</dd>
        </div>
        <div data-good={owed === 0}>
          <dt>{words.fix.damage}</dt>
          <dd>{owed === 0 ? words.fix.noneOwed : words.fix.owed(owed)}</dd>
        </div>
      </dl>
      <ul className="fixes">
        {order.map((id) => {
          const { name, what, after } = incident.fixes.find((fix) => fix.id === id)!;
          const last = tried.findLast((moment) => moment.id === id);
          return (
            <li key={id}>
              <button type="button" aria-busy={busy} onClick={() => !solved && onFix(id)}>
                <b>{name}</b> <span>{what}</span>
              </button>
              <div role="status">
                {last && (
                  <Arrival key={tried.indexOf(last)}>
                    <p>
                      {after} <b>{last.stopped ? incident.stopped : incident.broken}</b>
                    </p>
                    {/* Under the button that was pressed, because that is where the player looks. */}
                    {last === tried.at(-1) && verdict && <p className="verdict">{verdict}</p>}
                  </Arrival>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {solved && (
        <div className="shift-next">
          <button type="button" className="button button-sun" onClick={onNext}>
            {words.fix.next}
          </button>
        </div>
      )}
    </>
  );
}

/** What keeps an answer from being sent. A score for it would tell the player nothing. */
function problemWith(text: string) {
  if (/\p{Script=Arabic}/u.test(text)) return words.reply.onlyEnglish;
  if ((text.match(/\p{L}+/gu) ?? []).length < 3) return words.reply.tooShort;
}

function OwnAnswer({
  draft,
  onDraft,
  onReply,
}: {
  draft: string;
  onDraft: (text: string) => void;
  onReply: (text: string) => void;
}) {
  const [problem, setProblem] = useState<string>();
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => box.current?.focus(), []);
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const found = problemWith(draft);
        setProblem(found);
        if (found) box.current?.focus();
        else onReply(draft.trim());
      }}
    >
      <label htmlFor="own-answer">{words.reply.ownLabel}</label>
      <p id="own-hint">{words.reply.ownHint}</p>
      <textarea
        ref={box}
        id="own-answer"
        rows={6}
        maxLength={600}
        value={draft}
        aria-describedby="own-hint own-problem"
        aria-invalid={!!problem}
        onChange={(event) => {
          setProblem(undefined);
          onDraft(event.target.value);
        }}
      />
      <p id="own-problem" role="alert">
        {problem}
      </p>
      <button type="submit" className="button button-ink">
        {words.reply.sendOwn}
      </button>
    </form>
  );
}

export function ReplyStep({
  incident,
  order,
  draft,
  onDraft,
  onReply,
}: {
  incident: Incident;
  order: string[];
  /** The player's own text, or undefined as long as they do not want to write. */
  draft: string | undefined;
  onDraft: (text: string) => void;
  onReply: (text: string) => void;
}) {
  return (
    <>
      <p className="lead">{words.reply.text}</p>
      <ul className="replies">
        {order.map((id, index) => {
          const { text } = incident.replies.find((reply) => reply.id === id)!;
          return (
            <li key={id}>
              <p id={`reply-${index}`}>{text}</p>
              <button
                type="button"
                className="button button-ink"
                aria-describedby={`reply-${index}`}
                onClick={() => onReply(text)}
              >
                {words.reply.send}
              </button>
            </li>
          );
        })}
        <li className="own-answer">
          {draft === undefined ? (
            <button type="button" className="button button-line" onClick={() => onDraft("")}>
              {words.reply.write}
            </button>
          ) : (
            <OwnAnswer draft={draft} onDraft={onDraft} onReply={onReply} />
          )}
        </li>
      </ul>
    </>
  );
}
