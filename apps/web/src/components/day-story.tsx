"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { coverOf, DAY_STARTS, momentOf, sunAt, timeAt } from "@/lib/day";
import {
  between,
  ease,
  mix,
  pinnedProgress,
  playOnScroll,
  prefersLessMotion,
  scrollToMoment,
} from "@/lib/scroll";

export type DayLight = {
  name: string;
  photo: StaticImageData;
  background: string;
  ink: string;
  sun: string;
  title: string;
  text: string;
  startWith: ReactNode;
  product: ReactNode;
};

type Props = {
  /** The photo of the camera on the window sill, with everything that belongs on it. */
  hero: ReactNode;
  heroText: ReactNode;
  title: string;
  intro: string;
  timeOfDay: string;
  lights: DayLight[];
};

/**
 * Scrolling goes through the lens of the camera into a lane in Cairo, and then through one day.
 * The page only remembers which light is chosen. Everything that moves is written straight to the
 * elements, because React does not need to know about sixty small steps a second.
 */
export function DayStory({ hero, heroText, title, intro, timeOfDay, lights }: Props) {
  const stage = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const rim = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLElement>(null);
  const [chosen, setChosen] = useState(0);

  useEffect(() => {
    const lessMotion = prefersLessMotion();

    const draw = (progress: number) => {
      const screen = stage.current!.firstElementChild!;
      const zoom = ease(between(progress, 0.01, DAY_STARTS));

      const x = photo.current!.offsetLeft + lens.current!.offsetLeft;
      const y = photo.current!.offsetTop + lens.current!.offsetTop;
      const scale = lessMotion ? 1 : 1 + zoom * 1.8;
      const glass = (lens.current!.offsetWidth / 2) * scale * between(progress, 0.01, 0.05);
      const everything = Math.hypot(
        Math.max(x, screen.clientWidth - x),
        Math.max(y, screen.clientHeight - y),
      );
      const opening = ease(between(progress, 0.06, DAY_STARTS - 0.02));
      const radius = mix(glass, everything, opening);

      photo.current!.style.transform = `scale(${scale})`;
      const wordsLeft = 1 - between(progress, 0.02, 0.08);
      for (const part of [words.current!, ...photo.current!.querySelectorAll("a")]) {
        part.style.opacity = String(wordsLeft);
        part.style.visibility = wordsLeft ? "visible" : "hidden";
      }

      lane.current!.style.visibility = progress > 0.01 ? "visible" : "hidden";
      // With less motion the lane fades in, and nothing flies towards the visitor.
      lane.current!.style.opacity = lessMotion ? String(between(progress, 0.05, 0.12)) : "1";
      lane.current!.style.clipPath =
        lessMotion || opening === 1 ? "none" : `circle(${radius}px at ${x}px ${y}px)`;
      rim.current!.style.opacity = lessMotion || opening === 1 ? "0" : "1";
      rim.current!.style.transform = `translate(${x}px, ${y}px) scale(${radius / 100})`;

      lights.forEach((_, time) => {
        (lane.current!.children[time] as HTMLElement).style.opacity = String(
          coverOf(time, progress),
        );
      });

      const arrived = ease(between(progress, DAY_STARTS - 0.03, DAY_STARTS + 0.02));
      sheet.current!.style.visibility = arrived ? "visible" : "hidden";
      sheet.current!.style.opacity = String(arrived);
      sheet.current!.style.transform = lessMotion ? "" : `translateY(${(1 - arrived) * 4}rem)`;

      const way = sunAt(progress);
      sun.current!.style.insetInlineStart = `${mix(12.5, 87.5, way)}%`;
      sun.current!.style.bottom = `${Math.sqrt(1 - (2 * way - 1) ** 2) * 100}%`;
      setChosen(timeAt(progress));
    };

    return playOnScroll(() => pinnedProgress(stage.current!), draw);
  }, [lights]);

  const { background, ink, sun: sunColor } = lights[chosen];
  return (
    <section ref={stage} className="day">
      <div className="day-screen">
        <div ref={photo} className="day-hero">
          {hero}
          <i ref={lens} className="day-lens" />
        </div>
        <div ref={words}>{heroText}</div>
        <div ref={lane} className="day-lane">
          {lights.map(({ name, photo: scene }, time) => (
            <Image
              key={name}
              src={scene}
              alt={time === chosen ? name : ""}
              fill
              sizes="(min-aspect-ratio: 3/4) 100vw, 75vh"
            />
          ))}
        </div>
        <i ref={rim} className="day-rim" />
        <div ref={sheet} className="day-sheet" style={{ backgroundColor: background, color: ink }}>
          <h2 className="display">{title}</h2>
          <p className="day-intro">{intro}</p>
          <div className="day-sky" aria-hidden="true">
            <i ref={sun} style={{ backgroundColor: sunColor }} />
          </div>
          <div className="day-times" role="group" aria-label={timeOfDay}>
            {lights.map(({ name }, time) => (
              <button
                key={name}
                type="button"
                aria-pressed={time === chosen}
                onClick={() => scrollToMoment(stage.current!, momentOf(time))}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="day-advice" aria-live="polite">
            {lights.map((light, time) => (
              <div key={light.name} data-shown={time === chosen}>
                <h3 className="display">{light.title}</h3>
                <p>{light.text}</p>
                <p className="day-setting">{light.startWith}</p>
                {light.product}
              </div>
            ))}
          </div>
        </div>
      </div>
      <span id="light" className="day-anchor" />
    </section>
  );
}
