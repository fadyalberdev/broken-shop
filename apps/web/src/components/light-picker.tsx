"use client";

import Image, { type StaticImageData } from "next/image";
import { useState, type ReactNode } from "react";

export type PickableLight = {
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
  title: string;
  intro: string;
  timeOfDay: string;
  lights: PickableLight[];
  first: number;
};

/** One lane, four times of day. The page takes the colour of the light the visitor picks. */
export function LightPicker({ title, intro, timeOfDay, lights, first }: Props) {
  const [chosen, setChosen] = useState(first);
  const light = lights[chosen];
  return (
    <section
      id="light"
      className="light"
      style={{ backgroundColor: light.background, color: light.ink }}
    >
      <div className="light-grid">
        <div className="light-intro">
          <h2 className="display">{title}</h2>
          <p>{intro}</p>
        </div>
        <div className="light-scene">
          {lights.map(({ name, photo }, index) => (
            <Image
              key={name}
              src={photo}
              alt={index === chosen ? name : ""}
              fill
              sizes="(min-width: 900px) 55vw, 100vw"
              style={{ opacity: index === chosen ? 1 : 0 }}
            />
          ))}
          <span className="corners" />
        </div>
        <div>
          <div className="light-times" role="group" aria-label={timeOfDay}>
            {lights.map(({ name, sun }, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={index === chosen}
                onClick={() => setChosen(index)}
              >
                <i style={{ backgroundColor: sun }} />
                {name}
              </button>
            ))}
          </div>
          <div className="light-advice" aria-live="polite">
            <div>
              <h3 className="display">{light.title}</h3>
              <p>{light.text}</p>
              <p className="light-setting">{light.startWith}</p>
            </div>
            {light.product}
          </div>
        </div>
      </div>
    </section>
  );
}
