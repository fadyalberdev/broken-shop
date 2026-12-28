import type { Point, Score } from "@/on-call/reply-score";
import { words } from "@/on-call/words";

function Row({ point: { title, points, worth, quote, why, example } }: { point: Point }) {
  const lost = points < 0;
  return (
    <li data-good={points > 0}>
      <b className="display">
        <span aria-hidden="true">{lost ? `−${-points}` : `${points}/${worth}`}</span>
        <span className="sr-only">
          {lost ? words.end.lostPoints(-points) : words.end.ofPoints(points, worth)}
        </span>
      </b>
      <div>
        <h3>{title}</h3>
        {quote !== undefined && (
          <p>
            {words.end.youWrote} <q>{quote}</q>
          </p>
        )}
        {points <= 0 && <p>{why}</p>}
        {points === 0 && example && (
          <p>
            {words.end.sayFor} <q>{example}</q>
          </p>
        )}
      </div>
    </li>
  );
}

/** Every point of the answer, with the player's own words as the proof. */
export function AnswerScore({ reply, result }: { reply: string; result: Score }) {
  return (
    <section>
      <h2 className="display">{words.end.points}</h2>
      <div className="answer-score">
        <blockquote>{reply}</blockquote>
        <ul>
          {[...result.mistakes, ...result.facts].map((point) => (
            <Row key={point.id} point={point} />
          ))}
        </ul>
      </div>
    </section>
  );
}
