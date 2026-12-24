import type { Customer } from "@/on-call/game";
import { clock, words } from "@/on-call/words";

const FRAMES = 8;

/** Each customer's patience is a strip of film. When the last frame goes dark, they leave. */
export function Letters({ customers, now }: { customers: Customer[]; now: number }) {
  return (
    <section className="shift-letters" aria-label={words.letters}>
      <ul>
        {customers.map(({ order, name, letter, wroteAt, patience, leftAt, refunded }) => {
          const gone = leftAt !== undefined;
          const waited = now - wroteAt;
          return (
            <li key={order} className="letter" data-gone={gone}>
              <div>
                <h3>{name}</h3>
                <span>{gone ? words.gaveUp : words.waits(clock(waited))}</span>
              </div>
              <p>{letter}</p>
              {refunded && <p className="letter-stamp">{words.sentBack}</p>}
              {!gone && (
                <div className="patience" aria-hidden="true">
                  {Array.from({ length: FRAMES }, (_, frame) => (
                    <i key={frame} data-dark={frame < Math.floor((waited * FRAMES) / patience)} />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
