import { useEffect, useRef, type ReactNode } from "react";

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

export function ReplyStep({
  incident,
  order,
  onReply,
}: {
  incident: Incident;
  order: string[];
  onReply: (id: string) => void;
}) {
  return (
    <>
      <p className="lead">{words.reply.text}</p>
      <ul className="replies">
        {order.map((id, index) => (
          <li key={id}>
            <p id={`reply-${index}`}>{incident.replies.find((reply) => reply.id === id)!.text}</p>
            <button
              type="button"
              className="button button-ink"
              aria-describedby={`reply-${index}`}
              onClick={() => onReply(id)}
            >
              {words.reply.send}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
