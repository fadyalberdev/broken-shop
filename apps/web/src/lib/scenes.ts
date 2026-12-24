import type { StaticImageData } from "next/image";

import dawn from "@/photos/scenes/lane-dawn.jpg";
import gold from "@/photos/scenes/lane-gold.jpg";
import night from "@/photos/scenes/lane-night.jpg";
import noon from "@/photos/scenes/lane-noon.jpg";
import type { Language } from "./languages";

type Scene = {
  photo: StaticImageData;
  name: Record<Language, string>;
  /** How much light there is on 200 film, as an exposure value. */
  light: number;
};

/** One lane in Cairo at four times of day, always from the same spot. */
export const scenes = {
  dawn: { photo: dawn, name: { en: "Dawn", ar: "الفجر" }, light: 8 },
  noon: { photo: noon, name: { en: "Noon", ar: "الضهر" }, light: 16 },
  gold: { photo: gold, name: { en: "Golden hour", ar: "قبل المغرب" }, light: 13 },
  night: { photo: night, name: { en: "Night", ar: "بالليل" }, light: 5 },
} satisfies Record<string, Scene>;
