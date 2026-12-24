import type { StaticImageData } from "next/image";

import boxwood66 from "@/photos/boxwood-66.jpg";
import cedar45 from "@/photos/cedar-45.jpg";
import halcyon35 from "@/photos/halcyon-35.jpg";
import meridian50 from "@/photos/meridian-50.jpg";
import meridianSlr from "@/photos/meridian-slr.jpg";
import midnight800 from "@/photos/midnight-800.jpg";
import postcardInstant from "@/photos/postcard-instant.jpg";

/** Where each photo came from is written down in docs/photos.md. */
export const photos: Partial<Record<string, StaticImageData>> = {
  "boxwood-66": boxwood66,
  "cedar-45": cedar45,
  "halcyon-35": halcyon35,
  "meridian-50": meridian50,
  "meridian-slr": meridianSlr,
  "midnight-800": midnight800,
  "postcard-instant": postcardInstant,
};
