"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { doubleCharge as incident } from "@/on-call/double-charge";
import type { Game, Moment } from "@/on-call/game";
import { useShift } from "@/on-call/use-shift";
import { clock, words } from "@/on-call/words";
import { formatPrice } from "@/lib/money";
import lane from "@/photos/scenes/lane-night.jpg";

import { EndCard } from "./end-card";
import { Letters } from "./letters";
import { FixStep, LookStep, ReplyStep } from "./steps";

const STEPS = ["read", "look", "fix", "reply"] as const;
type Step = (typeof STEPS)[number];

/** `?night=4821` plays that exact night, so a game can be repeated. */
function chosenNight() {
  const asked = new URLSearchParams(window.location.search).get("night") ?? "";
  return /^\d{1,6}$/.test(asked) ? Number(asked) : anotherNight();
}
const anotherNight = () => 1000 + Math.floor(Math.random() * 9000);

/** Brings the next screen to its beginning, for the eyes and for a screen reader. */
function Screen({ title, children }: { title: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <section className="shift-work">
      <h2 ref={heading} tabIndex={-1} className="display">
        {title}
      </h2>
      {children}
    </section>
  );
}

function newsFrom(game: Game) {
  const last = game.moments.findLast(
    (moment): moment is Extract<Moment, { name: string }> =>
      (moment.what === "wrote" && moment.at > 0) || moment.what === "left",
  );
  if (!last) return words.firstNews(game.waiting);
  return last.what === "left" ? words.leftNews(last.name) : words.wrote(last.name);
}

export function OnCallGame({ shopLink }: { shopLink: string }) {
  const shift = useShift(incident);
  const [step, setStep] = useState<Step>("read");
  const [draft, setDraft] = useState<string>();
  const { phase, game, night } = shift;

  function start(seed: number) {
    setStep("read");
    setDraft(undefined);
    shift.start(seed);
  }

  if (phase !== "playing" || !game || !night) {
    return (
      <div className="shift-intro">
        <Image src={lane} alt="" fill sizes="100vw" preload />
        <div className="wrap">
          <h1 className="display">{phase === "failed" ? words.failed : incident.title}</h1>
          {phase === "loading" ? (
            <div role="status">
              <p className="lead">{words.loading}</p>
              <p className="appear-late">{words.slow}</p>
            </div>
          ) : (
            <>
              <p className="lead">{phase === "failed" ? words.failedText : incident.story}</p>
              <button
                type="button"
                className="button button-sun"
                onClick={() => start(chosenNight())}
              >
                {phase === "failed" ? words.tryAgain : words.start}
              </button>
              <p>{words.promise}</p>
              <p>{words.invented}</p>
            </>
          )}
        </div>
      </div>
    );
  }

  const solved = game.solvedAt !== undefined;
  const first = game.customers[0];
  const counters = [
    ["time", clock(game.now)],
    ["waiting", game.waiting],
    ["left", game.left],
    ["lost", formatPrice(game.lostCents, "en")],
  ] as const;

  if (game.reply !== undefined) {
    return (
      <EndCard
        incident={incident}
        game={game}
        reply={game.reply}
        seed={night.seed}
        shopLink={shopLink}
        onAgain={() => start(anotherNight())}
        onSame={() => start(night.seed)}
      />
    );
  }

  return (
    <div className="shift" data-step={step}>
      <h1 className="sr-only">{incident.title}</h1>
      <div className="shift-bar">
        <div className="wrap">
          <dl>
            {counters.map(([name, value]) => (
              <div key={name}>
                <dt>{words.counters[name]}</dt>
                <dd className="display">{value}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="shift-pause" onClick={shift.togglePause}>
            {shift.paused ? words.resume : words.pause}
          </button>
          <p role="status">{shift.paused ? words.paused : newsFrom(game)}</p>
        </div>
      </div>
      <div className="wrap shift-desk">
        <Letters customers={game.customers} now={game.now} />
        <div>
          <nav aria-label={words.stepsLabel} className="shift-steps">
            <ol>
              {STEPS.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    aria-current={name === step ? "step" : undefined}
                    disabled={name === "reply" && !solved}
                    title={name === "reply" && !solved ? words.notYet : undefined}
                    onClick={() => setStep(name)}
                  >
                    {words.steps[name]}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          {step === "read" && (
            <Screen key={step} title={words.read.title}>
              <p className="lead">{incident.readingHint}</p>
              <div className="shift-next">
                <button type="button" className="button button-sun" onClick={() => setStep("look")}>
                  {words.read.next}
                </button>
              </div>
            </Screen>
          )}
          {step === "look" && (
            <Screen key={step} title={words.look.title(first.name)}>
              <LookStep
                incident={incident}
                name={first.name}
                findings={shift.findings}
                busy={shift.busy}
                onCheck={(id) => shift.check(id, first.order, first.name)}
                onNext={() => setStep("fix")}
              />
            </Screen>
          )}
          {step === "fix" && (
            <Screen key={step} title={words.fix.title}>
              <FixStep
                incident={incident}
                order={night.fixes}
                game={game}
                busy={shift.busy}
                onFix={shift.fix}
                onNext={() => setStep("reply")}
              />
            </Screen>
          )}
          {step === "reply" && (
            <Screen key={step} title={words.reply.title}>
              <ReplyStep
                incident={incident}
                order={night.replies}
                draft={draft}
                onDraft={(text) => {
                  setDraft(text);
                  shift.pause(); // nobody should lose customers because they type slowly
                }}
                onReply={shift.reply}
              />
            </Screen>
          )}
        </div>
      </div>
    </div>
  );
}
