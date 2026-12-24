"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  between,
  ease,
  mix,
  pinnedProgress,
  playOnScroll,
  prefersLessMotion,
  scrollToMoment,
} from "@/lib/scroll";

import type { PartInWords } from "./camera-parts";

type Props = {
  title: string[];
  photo: StaticImageData;
  parts: PartInWords[];
  /** Name, price and link, at the end of every step. */
  action: ReactNode;
  label: string;
};

/** Step 0 shows the whole camera, then every part gets one step. */
export function CameraTour({ title, photo, parts, action, label }: Props) {
  const stage = useRef<HTMLElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const count = parts.length + 1;

  useEffect(() => {
    const lessMotion = prefersLessMotion();

    const draw = (progress: number) => {
      const along = Math.min(progress * count, count - 0.001);
      const from = Math.floor(along);
      const to = Math.min(from + 1, count - 1);
      // Rest on a part for most of its step, then travel to the next one.
      const travel = ease(between(along - from, 0.65, 1));
      setStep(travel > 0.5 ? to : from);
      if (lessMotion) return;

      const box = picture.current!;
      const view = (index: number) => {
        if (index === 0) return { x: 0, y: 0, scale: 1 };
        const { x, y } = parts[index - 1];
        const scale = 2.1;
        return {
          x: target.current!.offsetLeft - box.offsetLeft - (x / 100) * box.offsetWidth * scale,
          y: target.current!.offsetTop - box.offsetTop - (y / 100) * box.offsetHeight * scale,
          scale,
        };
      };
      const [a, b] = [view(from), view(to)];
      const x = mix(a.x, b.x, travel);
      const y = mix(a.y, b.y, travel);
      box.style.transform = `translate(${x}px, ${y}px) scale(${mix(a.scale, b.scale, travel)})`;
    };

    return playOnScroll(() => pinnedProgress(stage.current!), draw);
  }, [count, parts]);

  const part = parts[step - 1];
  return (
    <section ref={stage} className="tour">
      <div className="tour-screen">
        <div ref={picture} className="tour-picture">
          <Image src={photo} alt="" sizes="(min-width: 900px) 190vw, 300vw" />
          {part && (
            <i key={step} className="tour-pin" style={{ left: `${part.x}%`, top: `${part.y}%` }} />
          )}
        </div>
        <i ref={target} className="tour-target" />
        <h2 className="display" data-shown={!part}>
          {title.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h2>
        <div className="tour-note">
          <div className="tour-steps" role="group" aria-label={label}>
            {parts.map(({ name }, index) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-pressed={index + 1 === step}
                onClick={() => scrollToMoment(stage.current!, (index + 1.3) / count)}
              >
                <i>{index + 1}</i>
              </button>
            ))}
          </div>
          <div className="tour-words" aria-live="polite">
            {parts.map(({ name, text }, index) => (
              <p key={name} data-shown={index + 1 === Math.max(step, 1)}>
                <b className="display">{name}</b>
                {text}
              </p>
            ))}
          </div>
          {action}
        </div>
      </div>
    </section>
  );
}
