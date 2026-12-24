import type { StaticImageData } from "next/image";

import boxwood66 from "@/photos/boxwood-66.jpg";
import canvasCarry from "@/photos/canvas-carry.jpg";
import cedar45 from "@/photos/cedar-45.jpg";
import halcyon35 from "@/photos/halcyon-35.jpg";
import lumenMeter from "@/photos/lumen-meter.jpg";
import meridian135 from "@/photos/meridian-135.jpg";
import meridian50 from "@/photos/meridian-50.jpg";
import meridianSlr from "@/photos/meridian-slr.jpg";
import midnight800 from "@/photos/midnight-800.jpg";
import noon200 from "@/photos/noon-200.jpg";
import postcardInstant from "@/photos/postcard-instant.jpg";
import stiltTripod from "@/photos/stilt-tripod.jpg";

const INK = "#0a1433";
const WHITE = "#ffffff";

export type Shot = {
  photo: StaticImageData;
  /** The paper behind the product, so the card can carry on in the same colour. */
  paper: string;
  /** Text colour that is easy to read on that paper (at least 4.5 to 1). */
  ink: string;
  /** A deeper colour for the product's own page, where the card colour is too loud. */
  page?: { paper: string; ink: string };
};

/** Where each photo came from is written down in docs/photos.md. */
export const shots: Partial<Record<string, Shot>> = {
  "boxwood-66": { photo: boxwood66, paper: "#e3ba6d", ink: INK },
  "canvas-carry": { photo: canvasCarry, paper: "#80929a", ink: INK },
  "cedar-45": { photo: cedar45, paper: "#a0aa92", ink: INK },
  "halcyon-35": {
    photo: halcyon35,
    paper: "#d75847",
    ink: INK,
    page: { paper: "#b03a2e", ink: WHITE },
  },
  "lumen-meter": { photo: lumenMeter, paper: "#d78140", ink: INK },
  "meridian-135": { photo: meridian135, paper: "#4c6b51", ink: WHITE },
  "meridian-50": { photo: meridian50, paper: "#cc8567", ink: INK },
  "meridian-slr": { photo: meridianSlr, paper: "#2b5f78", ink: WHITE },
  "midnight-800": { photo: midnight800, paper: "#d4d8dc", ink: INK },
  "noon-200": { photo: noon200, paper: "#f3c240", ink: INK },
  "postcard-instant": { photo: postcardInstant, paper: "#bbd1d8", ink: INK },
  "stilt-tripod": { photo: stiltTripod, paper: "#e5b2a9", ink: INK },
};

export const EMPTY_SHELF = { paper: "#e0d5c1", ink: INK };
