import gold from "@/photos/scenes/lane-gold.jpg";
import night from "@/photos/scenes/lane-night.jpg";
import noon from "@/photos/scenes/lane-noon.jpg";
import oranges from "@/photos/scenes/shot-oranges.jpg";
import street from "@/photos/scenes/shot-street.jpg";
import tea from "@/photos/scenes/shot-tea.jpg";

import type { Both } from "./both";

export const hero = {
  title: {
    en: "Cameras for people who take their time",
    ar: "كاميرات للي مش مستعجل على الصورة",
  },
  photo: {
    en: "Halcyon 35 film camera on a stone window sill above the rooftops of old Cairo",
    ar: "كاميرا هالسيون 35 على شباك حجر بيبص على سطوح القاهرة القديمة",
  },
  shop: { en: "See the shop", ar: "ادخل المحل" },
} satisfies Record<string, Both>;

export const light = {
  title: { en: "What light are you in?", ar: "النور عندك عامل إزاي؟" },
  intro: {
    en: "One lane in Cairo, four times of day. Pick yours and we will tell you what to carry.",
    ar: "نفس الحارة في القاهرة، من الفجر لحد الليل. قولنا هتصوّر إمتى ونقولك تاخد معاك إيه.",
  },
  timeOfDay: { en: "Time of day", ar: "الوقت من اليوم" },
  startWith: { en: "Start with", ar: "ابدأ بـ" },
  and: { en: "at", ar: "على" },
} satisfies Record<string, Both>;

type LightAdvice = {
  scene: "dawn" | "noon" | "gold" | "night";
  background: string;
  ink: string;
  sun: string;
  title: Both;
  text: Both;
  aperture: string;
  shutter: string;
  slug: string;
};

export const lights: LightAdvice[] = [
  {
    scene: "dawn",
    background: "#d9cfe0",
    ink: "#0a1433",
    sun: "#e7a9b4",
    title: { en: "Soft, and not much of it", ar: "نور هادي وقليل" },
    text: {
      en: "The shutter has to stay open for a while. Stand the camera on something that does not shake.",
      ar: "الشاتر لازم يفضل مفتوح شوية. حط الكاميرا على حاجة مبتتهزّش.",
    },
    aperture: "f/8",
    shutter: "1/4",
    slug: "stilt-tripod",
  },
  {
    scene: "noon",
    background: "#f3c240",
    ink: "#0a1433",
    sun: "#ffffff",
    title: { en: "Hard sun, short shadows", ar: "شمس جامدة وضل قصير" },
    text: {
      en: "More light than you need. A slow film and a small opening keep the walls from burning out.",
      ar: "النور أكتر من اللي محتاجه. فيلم بطيء وفتحة ضيقة، والحيطان متتحرقش في الصورة.",
    },
    aperture: "f/16",
    shutter: "1/250",
    slug: "noon-200",
  },
  {
    scene: "gold",
    background: "#e9a45f",
    ink: "#0a1433",
    sun: "#c4472f",
    title: { en: "One good hour", ar: "أحلى ساعة في اليوم" },
    text: {
      en: "Low sun and long shadows. A longer lens pulls the glowing end of the lane closer.",
      ar: "الشمس نازلة والضل طويل. عدسة أطول تقرّبلك آخر الحارة وهو منوّر.",
    },
    aperture: "f/5.6",
    shutter: "1/250",
    slug: "meridian-135",
  },
  {
    scene: "night",
    background: "#0e1d4a",
    ink: "#ffffff",
    sun: "#f3c240",
    title: { en: "One lamp is enough", ar: "لمبة واحدة تكفي" },
    text: {
      en: "Fast film sees in the dark, and its grain suits the street. Hold your breath and press.",
      ar: "الفيلم السريع بيشوف في الضلمة، والحبيبات بتاعته لايقة على الشارع. اكتم نفسك ودوس.",
    },
    aperture: "f/2",
    shutter: "1/60",
    slug: "midnight-800",
  },
];

export const shelves = {
  title: { en: "Twelve things, all of them useful", ar: "12 حاجة، وكلها هتنفعك" },
  cameras: { en: "5 to choose from", ar: "5 تختار منهم" },
  lenses: { en: "2 lenses", ar: "عدستين" },
  film: { en: "2 films", ar: "فيلمين" },
  gear: { en: "A bag, a meter and a tripod", ar: "شنطة ومقياس إضاءة وترايبود" },
} satisfies Record<string, Both>;

export const cedarTitle: Both<string[]> = {
  en: ["One sheet.", "One photo.", "No hurry."],
  ar: ["لوح واحد.", "صورة واحدة.", "وعلى مهلك."],
};

export const cedarSteps: Both = { en: "Parts of the camera", ar: "أجزاء الكاميرا" };

export const kit = {
  title: { en: "Everything for your first roll", ar: "كل اللي محتاجه لأول فيلم" },
  items: [
    {
      slug: "halcyon-35",
      text: {
        en: "The camera. You set everything by hand.",
        ar: "الكاميرا. كل حاجة بتظبطها بإيدك.",
      },
    },
    {
      slug: "noon-200",
      text: { en: "The film. 36 photos in warm colour.", ar: "الفيلم. 36 صورة بألوان دافية." },
    },
    {
      slug: "lumen-meter",
      text: { en: "The meter. It tells you what to set.", ar: "المقياس. بيقولك تظبطها على إيه." },
    },
  ],
};

export const film = {
  title: { en: "What the film sees", ar: "الفيلم بيشوف إيه" },
  intro: {
    en: "Noon 200 keeps the warmth. Midnight 800 keeps the dark.",
    ar: "نون 200 بيمسك الدفا، وميدنايت 800 بيمسك الليل.",
  },
  frames: [
    {
      photo: oranges,
      on: "noon",
      alt: { en: "Oranges on a wooden cart", ar: "برتقان على عربية خشب" },
    },
    {
      photo: tea,
      on: "noon",
      alt: { en: "Tea with mint on a blue table", ar: "شاي بالنعناع على ترابيزة زرقا" },
    },
    {
      photo: street,
      on: "midnight",
      alt: { en: "A cat under an arch at night", ar: "قطة تحت قوس بالليل" },
    },
    { photo: noon, on: "noon", alt: { en: "The lane at noon", ar: "الحارة في عز الضهر" } },
    {
      photo: night,
      on: "midnight",
      alt: { en: "The lamp by the blue door", ar: "اللمبة اللي جنب الباب الأزرق" },
    },
    { photo: gold, on: "noon", alt: { en: "The lane before sunset", ar: "الحارة قبل المغرب" } },
  ],
} as const;

export const rolls = {
  noon: { en: "Noon 200", ar: "نون 200" },
  midnight: { en: "Midnight 800", ar: "ميدنايت 800" },
} satisfies Record<string, Both>;
