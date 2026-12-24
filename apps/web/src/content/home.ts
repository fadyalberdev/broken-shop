import lane from "@/photos/scenes/lane-gold.jpg";
import oranges from "@/photos/scenes/shot-oranges.jpg";
import street from "@/photos/scenes/shot-street.jpg";
import tea from "@/photos/scenes/shot-tea.jpg";

import type { Both } from "./both";

export const hero = {
  title: {
    en: "Cameras for people who take their time",
    ar: "كاميرات لمن لا يستعجل الصورة",
  },
  photo: {
    en: "Halcyon 35 film camera on a stone window sill above the rooftops of old Cairo",
    ar: "كاميرا هالسيون 35 على حافة نافذة حجرية تطل على أسطح القاهرة القديمة",
  },
  shop: { en: "See the shop", ar: "ادخل المتجر" },
} satisfies Record<string, Both>;

export const light = {
  title: { en: "What light are you in?", ar: "في أي ضوء أنت؟" },
  intro: {
    en: "One lane in Cairo, four times of day. Pick yours and we will tell you what to carry.",
    ar: "حارة واحدة في القاهرة، وأربعة أوقات من اليوم. اختر وقتك ونخبرك بما تحمله معك.",
  },
  timeOfDay: { en: "Time of day", ar: "وقت اليوم" },
  startWith: { en: "Start with", ar: "ابدأ بـ" },
  and: { en: "at", ar: "و" },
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
    title: { en: "Soft, and not much of it", ar: "ضوء ناعم وقليل" },
    text: {
      en: "The shutter has to stay open for a while. Stand the camera on something that does not shake.",
      ar: "يحتاج الغالق أن يبقى مفتوحًا مدة أطول. ثبّت الكاميرا على شيء لا يهتز.",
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
    title: { en: "Hard sun, short shadows", ar: "شمس قوية وظلال قصيرة" },
    text: {
      en: "More light than you need. A slow film and a small opening keep the walls from burning out.",
      ar: "ضوء أكثر مما تحتاج. فيلم بطيء وفتحة صغيرة يحفظان تفاصيل الجدران.",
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
    title: { en: "One good hour", ar: "ساعة واحدة جميلة" },
    text: {
      en: "Low sun and long shadows. A longer lens pulls the glowing end of the lane closer.",
      ar: "شمس منخفضة وظلال طويلة. عدسة أطول تقرّب آخر الحارة المضيء.",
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
    title: { en: "One lamp is enough", ar: "مصباح واحد يكفي" },
    text: {
      en: "Fast film sees in the dark, and its grain suits the street. Hold your breath and press.",
      ar: "الفيلم السريع يرى في العتمة، وحبيباته تليق بالشارع. احبس أنفاسك واضغط.",
    },
    aperture: "f/2",
    shutter: "1/60",
    slug: "midnight-800",
  },
];

export const shelves = {
  title: { en: "Twelve things, all of them useful", ar: "اثنتا عشرة قطعة، وكلها تنفع" },
  cameras: { en: "5 to choose from", ar: "5 للاختيار" },
  lenses: { en: "2 lenses", ar: "عدستان" },
  film: { en: "2 films", ar: "فيلمان" },
  gear: { en: "A bag, a meter and a tripod", ar: "حقيبة ومقياس إضاءة وحامل" },
} satisfies Record<string, Both>;

export const cedarTitle: Both<string[]> = {
  en: ["One sheet.", "One photo.", "No hurry."],
  ar: ["لوح واحد.", "صورة واحدة.", "بلا عجلة."],
};

export const kit = {
  title: { en: "Everything for your first roll", ar: "كل ما يحتاجه فيلمك الأول" },
  items: [
    {
      slug: "halcyon-35",
      text: { en: "The camera. You set everything by hand.", ar: "الكاميرا. تضبط كل شيء بيدك." },
    },
    {
      slug: "noon-200",
      text: { en: "The film. 36 photos in warm colour.", ar: "الفيلم. 36 صورة بألوان دافئة." },
    },
    {
      slug: "lumen-meter",
      text: { en: "The meter. It tells you what to set.", ar: "المقياس. يخبرك بالضبط المناسب." },
    },
  ],
};

export const film = {
  title: { en: "What the film sees", ar: "ما يراه الفيلم" },
  intro: {
    en: "Noon 200 keeps the warmth. Midnight 800 keeps the dark. Slide the strip.",
    ar: "نون 200 يحفظ الدفء، وميدنايت 800 يحفظ العتمة. حرّك الشريط.",
  },
  frames: [
    {
      photo: oranges,
      film: { en: "Noon 200", ar: "نون 200" },
      alt: { en: "Oranges on a wooden cart", ar: "برتقال على عربة خشبية" },
    },
    {
      photo: tea,
      film: { en: "Noon 200", ar: "نون 200" },
      alt: { en: "Tea with mint on a blue table", ar: "شاي بالنعناع على طاولة زرقاء" },
    },
    {
      photo: street,
      film: { en: "Midnight 800", ar: "ميدنايت 800" },
      alt: { en: "A cat under an arch at night", ar: "قطة تحت قوس في الليل" },
    },
    {
      photo: lane,
      film: { en: "Noon 200", ar: "نون 200" },
      alt: { en: "The lane before sunset", ar: "الحارة قبل الغروب" },
    },
  ],
};
