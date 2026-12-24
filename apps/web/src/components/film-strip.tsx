"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";

import { between, passingProgress, playOnScroll, prefersLessMotion } from "@/lib/scroll";

export type Frame = { photo: StaticImageData; alt: string; film: string; blackAndWhite?: boolean };

/** Winds sideways while the page scrolls past. With less motion it is a normal list to swipe. */
export function FilmStrip({ frames, label }: { frames: Frame[]; label: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const roll = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersLessMotion()) return;
    const window_ = strip.current!;
    window_.dataset.moving = "true";
    const direction = getComputedStyle(window_).direction === "rtl" ? 1 : -1;
    return playOnScroll(
      () => passingProgress(window_),
      (progress) => {
        const hidden = Math.max(0, roll.current!.scrollWidth - window_.clientWidth);
        const x = direction * hidden * between(progress, 0.15, 0.85);
        roll.current!.style.transform = `translateX(${x}px)`;
      },
    );
  }, []);

  return (
    <div ref={strip} className="strip" tabIndex={0} role="group" aria-label={label}>
      <div ref={roll} className="strip-roll">
        {frames.map(({ photo, alt, film, blackAndWhite }, index) => (
          <figure key={alt}>
            <Image
              src={photo}
              alt={alt}
              sizes="460px"
              className={blackAndWhite ? "blackAndWhite" : undefined}
            />
            <figcaption>
              {index + 1}. {film}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
