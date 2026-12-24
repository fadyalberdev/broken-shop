"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

import type { Words } from "@/lib/dictionaries";
import { APERTURES, SHUTTERS, stopsOff, verdictOf } from "@/lib/exposure";

type Scene = { name: string; photo: StaticImageData; light: number };
type Props = { title: string; text: string; scenes: Scene[]; words: Words["exposure"] };

const METER_STEP = 22.25;
const clamp = (value: number, most: number) => Math.max(-most, Math.min(most, value));

/** Says what these settings do to a photo that is exposed correctly. */
function adviceFor(stops: number, aperture: number, shutter: number, words: Words["exposure"]) {
  if (stops < 0) return words.letMoreIn;
  if (stops > 0) return words.letLessIn;
  if (shutter < SHUTTERS.indexOf("1/125")) return words.holdStill;
  return aperture < APERTURES.indexOf("f/8") ? words.softBackground : words.allSharp;
}

/** Two controls, one needle. It starts two stops too dark, so there is something to fix. */
export function ExposureTool({ title, text, scenes, words }: Props) {
  const [scene, setScene] = useState(1);
  const [aperture, setAperture] = useState(APERTURES.indexOf("f/11"));
  const [shutter, setShutter] = useState(SHUTTERS.indexOf("1/250"));
  const [taken, setTaken] = useState({ count: 0, verdict: "" });

  const stops = stopsOff(scenes[scene].light, aperture, shutter);
  const verdict = words.verdicts[verdictOf(stops)];
  const brightness = 2 ** (clamp(stops, 5) * 0.55);

  return (
    <div className="split try-grid">
      <div className="try-intro">
        <h2 className="display">{title}</h2>
        <p>{text}</p>
      </div>
      <div className="viewfinder">
        {scenes.map(({ name, photo }, index) => (
          <Image
            key={name}
            src={photo}
            alt={index === scene ? name : ""}
            fill
            sizes="(min-width: 900px) 550px, 100vw"
            style={{ opacity: index === scene ? 1 : 0, filter: `brightness(${brightness})` }}
          />
        ))}
        <span className="corners" />
        <span className="meter" aria-hidden="true">
          <em>+</em>
          <i style={{ top: 105 - clamp(stops, 4) * METER_STEP }} />
          <em>−</em>
        </span>
        {taken.count > 0 && <span key={taken.count} className="blink" />}
      </div>
      <div className="controls">
        <div className="verdict" aria-live="polite">
          <b className="display">{verdict}</b>
          {adviceFor(stops, aperture, shutter, words)}
        </div>
        <div className="segments" role="group" aria-label={words.light}>
          {scenes.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === scene}
              onClick={() => setScene(index)}
            >
              {name}
            </button>
          ))}
        </div>
        <Dial
          name={words.opening}
          ends={[words.wide, words.small]}
          values={APERTURES}
          chosen={aperture}
          onChoose={setAperture}
        />
        <Dial
          name={words.shutter}
          ends={[words.slow, words.fast]}
          values={SHUTTERS}
          chosen={shutter}
          onChoose={setShutter}
        />
        <button
          type="button"
          className="button button-sun"
          onClick={() => setTaken(({ count }) => ({ count: count + 1, verdict }))}
        >
          {words.takePhoto}
        </button>
        <p className="min-h-[1.6em]" role="status">
          {taken.count > 0 &&
            `${words.photoTaken.replace("{count}", String(taken.count))} ${taken.verdict}`}
        </p>
      </div>
    </div>
  );
}

type DialProps = {
  name: string;
  ends: [string, string];
  values: readonly string[];
  chosen: number;
  onChoose: (index: number) => void;
};

function Dial({ name, ends, values, chosen, onChoose }: DialProps) {
  return (
    <label className="dial">
      <span>
        {name}
        <bdi dir="ltr" className="display">
          {values[chosen]}
        </bdi>
      </span>
      <input
        type="range"
        min={0}
        max={values.length - 1}
        value={chosen}
        aria-label={name}
        aria-valuetext={values[chosen]}
        onChange={(event) => onChoose(Number(event.target.value))}
      />
      <small aria-hidden="true">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </small>
    </label>
  );
}
