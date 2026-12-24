"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

export type PartInWords = { x: number; y: number; name: string; text: string };

type Props = { photo: StaticImageData; alt: string; sizes: string; parts: PartInWords[] };

/** Numbered pins on a photo. Pressing one explains that part underneath. */
export function CameraParts({ photo, alt, sizes, parts }: Props) {
  const [chosen, setChosen] = useState(1);
  return (
    <>
      <div className="parts-photo">
        <Image src={photo} alt={alt} sizes={sizes} />
        {parts.map(({ x, y, name }, index) => (
          <button
            key={name}
            type="button"
            className="pin"
            style={{ left: `${x}%`, top: `${y}%` }}
            aria-label={name}
            aria-pressed={index === chosen}
            onClick={() => setChosen(index)}
          >
            <i>{index + 1}</i>
          </button>
        ))}
      </div>
      <div className="parts-note" aria-live="polite">
        <b className="display">{parts[chosen].name}</b>
        {parts[chosen].text}
      </div>
    </>
  );
}
