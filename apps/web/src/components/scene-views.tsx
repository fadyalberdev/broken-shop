"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

import type { View } from "@/content/products";

type ViewInWords = Omit<View, "name" | "text"> & { name: string; text: string };

type Props = {
  title: string;
  text: string;
  photo: StaticImageData;
  alt: string;
  views: ViewInWords[];
  label: string;
};

/** The same scene seen in different ways: through another lens, on other film, or later. */
export function SceneViews({ title, text, photo, alt, views, label }: Props) {
  const [chosen, setChosen] = useState(0);
  const view = views[chosen];
  const zooms = views.some(({ zoom }) => zoom);
  return (
    <div className="split try-grid">
      <div className="try-intro">
        <h2 className="display">{title}</h2>
        <p>{text}</p>
      </div>
      <div className="viewfinder">
        <Image
          src={photo}
          alt={view.photo ? "" : alt}
          fill
          // A closer view shows a small piece of the photo, so it needs far more pixels.
          sizes={zooms ? "1728px" : "(min-width: 900px) 550px, 100vw"}
          className={view.look}
          style={{ transform: `scale(${view.zoom ?? (view.look === "shaken" ? 1.04 : 1)})` }}
        />
        {views.map(
          (one, index) =>
            one.photo && (
              <Image
                key={one.name}
                src={one.photo}
                alt={index === chosen ? one.name : ""}
                fill
                sizes="(min-width: 900px) 550px, 100vw"
                style={{ opacity: index === chosen ? 1 : 0 }}
              />
            ),
        )}
        <span className="corners" />
      </div>
      <div className="controls">
        <div className="segments" role="group" aria-label={label}>
          {views.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === chosen}
              onClick={() => setChosen(index)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="verdict" aria-live="polite">
          <b className="display">{view.name}</b>
          {view.text}
        </div>
      </div>
    </div>
  );
}
