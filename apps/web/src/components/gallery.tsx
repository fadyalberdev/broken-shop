"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

export type GalleryPhoto = { photo: StaticImageData; alt: string; low?: boolean };

/** `low` keeps the bottom of a tall photo in view, where the camera stands. */
const position = ({ low }: GalleryPhoto) => ({ objectPosition: low ? "50% 84%" : "50% 50%" });

export function Gallery({ photos, label }: { photos: GalleryPhoto[]; label: string }) {
  const [chosen, setChosen] = useState(0);
  return (
    <>
      <div className="gallery">
        {photos.map((one, index) => (
          <Image
            key={one.alt}
            src={one.photo}
            alt={index === chosen ? one.alt : ""}
            fill
            sizes="(min-width: 900px) 800px, 160vw"
            preload={index === 0}
            style={{ ...position(one), opacity: index === chosen ? 1 : 0 }}
          />
        ))}
      </div>
      {photos.length > 1 && (
        <div className="thumbnails" role="group" aria-label={label}>
          {photos.map((one, index) => (
            <button
              key={one.alt}
              type="button"
              aria-label={one.alt}
              aria-pressed={index === chosen}
              onClick={() => setChosen(index)}
            >
              <Image src={one.photo} alt="" fill sizes="170px" style={position(one)} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
