import type { StaticImageData } from "next/image";

import cedar from "@/photos/cedar-45.jpg";
import halcyonBack from "@/photos/halcyon-35-back.jpg";
import halcyonTop from "@/photos/halcyon-35-top.jpg";
import window from "@/photos/scenes/hero-tall.jpg";
import dawn from "@/photos/scenes/lane-dawn.jpg";
import gold from "@/photos/scenes/lane-gold.jpg";
import night from "@/photos/scenes/lane-night.jpg";
import noon from "@/photos/scenes/lane-noon.jpg";
import oranges from "@/photos/scenes/shot-oranges.jpg";
import street from "@/photos/scenes/shot-street.jpg";
import tea from "@/photos/scenes/shot-tea.jpg";

import { ltr, type Both } from "./both";

/** A part of a camera, placed on its photo in percent from the top left corner. */
export type Part = { x: number; y: number; name: Both; text: Both };

/** One way of looking at the same scene: closer, shaken, faded or without colour. */
export type View = {
  name: Both;
  text: Both;
  /** How much closer than a 40mm lens. */
  zoom?: number;
  look?: "shaken" | "blackAndWhite" | "undeveloped" | "halfDeveloped";
  photo?: StaticImageData;
};

type TryIt =
  | { kind: "exposure"; title: Both; text: Both }
  | { kind: "views"; title: Both; text: Both; photo: StaticImageData; alt: Both; views: View[] };

type ProductPage = {
  /** Three short reasons, next to the price. */
  facts: Both[];
  details: { name: Both; value: Both }[];
  inTheBox: Both[];
  questions: { question: Both; answer: Both }[];
  goesWellWith: string[];
  tryIt: TryIt;
  morePhotos?: { photo: StaticImageData; alt: Both; low?: boolean }[];
  parts?: { title: Both<string[]>; photo: StaticImageData; alt: Both; list: Part[] };
  steps?: { title: Both; photo: StaticImageData; alt: Both; list: Both[] };
};

const both = (en: string, ar: string): Both => ({ en, ar });

const names = {
  film: both("Film", "الفيلم"),
  photos: both("Photos", "الصور"),
  lens: both("Lens", "العدسة"),
  shutter: both("Shutter", "الشاتر"),
  focus: both("Focus", "الفوكس"),
  battery: both("Battery", "البطارية"),
  fits: both("Fits", "تنفع مع"),
  opening: both("Opening", "الفتحة"),
  closest: both("Closest", "أقرب مسافة"),
  bestFor: both("Best for", "أحسن حاجة لـ"),
  speed: both("Speed", "الحساسية"),
  look: both("Look", "الشكل"),
  weight: both("Weight", "الوزن"),
  material: both("Material", "الخامة"),
};

const lensCap = both("Lens cap", "غطا العدسة");
const strap = both("Neck strap", "حزام رقبة");
const noBattery = both("None", "مش محتاجة");
const handShutter = both(
  "1/30 to 1/500, and as long as you hold it",
  `من ${ltr("1/30")} إلى ${ltr("1/500")}، أو طول ما انت دايس`,
);
const canIBuyIt = {
  question: both("Can I really buy it?", "ينفع أشتري بجد؟"),
  answer: both(
    "No. Kadr is an invented shop. Nothing is charged and nothing is sent.",
    "لأ. كادر محل خيالي. مش هنسحب منك فلوس ومش هنبعت حاجة.",
  ),
};

const lane = both("A lane in old Cairo", "حارة في القاهرة القديمة");

const exposure = (en: string, ar: string): TryIt => ({
  kind: "exposure",
  title: both(en, ar),
  text: both(
    "Two controls decide every photo. Move them until the needle sits in the middle.",
    "حاجتين بيتحكموا في كل صورة. حرّكهم لحد ما المؤشر يقف في النص.",
  ),
});

const lensViews: View[] = [
  {
    name: both("40mm", "40 مللي"),
    text: both("The whole lane, as you walk into it.", "الحارة كلها، زي ما بتشوفها وانت داخل."),
  },
  {
    name: both("50mm", "50 مللي"),
    text: both("About what your eye rests on.", "تقريبًا اللي عينك بتركّز عليه."),
    zoom: 1.25,
  },
  {
    name: both("135mm", "135 مللي"),
    text: both(
      "The far end of the lane, without taking a step.",
      "آخر الحارة، من غير ما تتحرك خطوة.",
    ),
    zoom: 3.375,
  },
];

export const cedarParts: Part[] = [
  {
    x: 31,
    y: 31,
    name: both("Ground glass", "إزاز الفوكس"),
    text: both(
      "The picture appears here upside down, as big as the film. Many people focus it with a magnifier.",
      "الصورة بتظهر هنا مقلوبة وبنفس حجم الفيلم. ناس كتير بتظبط الفوكس بعدسة مكبّرة.",
    ),
  },
  {
    x: 42,
    y: 50,
    name: both("Bellows", "المنفاخ"),
    text: both(
      "Slide the front forward and near things become sharp. Slide it back for the horizon.",
      "زُق الوش لقدام والقريب يوضح، ورجّعه لورا والبعيد يوضح.",
    ),
  },
  {
    x: 63,
    y: 49,
    name: both("Lens", "العدسة"),
    text: both(
      "It has its own shutter. You cock it, wait for the moment, and press the cable.",
      "ليها شاتر لوحدها. تعمّره، تستنى اللحظة، وتدوس على الكابل.",
    ),
  },
  {
    x: 52,
    y: 84,
    name: both("Wooden bed", "القاعدة الخشب"),
    text: both(
      "The whole camera folds down into it and closes like a box.",
      "الكاميرا كلها بتتطبق جواها وتقفل زي العلبة.",
    ),
  },
];

export const productPages: Partial<Record<string, ProductPage>> = {
  "halcyon-35": {
    facts: [
      both("Needs no battery, ever", "مش محتاجة بطارية خالص"),
      both("Fits in a coat pocket", "تدخل في جيب الجاكيت"),
      both("Quiet enough for a library", "صوتها هادي حتى لو في مكتبة"),
    ],
    morePhotos: [
      { photo: halcyonTop, alt: both("From above", "من فوق") },
      { photo: halcyonBack, alt: both("With the back open", "والضهر مفتوح") },
      { photo: window, alt: both("On a window sill", "على الشباك"), low: true },
    ],
    tryIt: exposure("Try it before you hold it", "جرّبها قبل ما تمسكها"),
    parts: {
      title: { en: ["Five parts.", "No menus."], ar: ["خمس حتت.", "ومن غير قوايم."] },
      photo: halcyonTop,
      alt: both("Halcyon 35 seen from above", "هالسيون 35 من فوق"),
      list: [
        {
          x: 50,
          y: 41,
          name: both("Focus ring", "حلقة الفوكس"),
          text: both(
            "Turn it until the two pictures in the viewfinder become one.",
            "لفّها لحد ما الصورتين اللي شايفهم في الكاميرا يبقوا صورة واحدة.",
          ),
        },
        {
          x: 63,
          y: 60,
          name: both("Shutter speed", "سرعة الشاتر"),
          text: both(
            "How long the film sees light: from 1/30 of a second to 1/500.",
            `الفيلم بيشوف النور قد إيه: من ${ltr("1/30")} إلى ${ltr("1/500")} من الثانية.`,
          ),
        },
        {
          x: 70.5,
          y: 54.5,
          name: both("Shutter button", "زرار التصوير"),
          text: both(
            "Press slowly. You will hear one quiet click.",
            "دوس بالراحة، وهتسمع تكّة واحدة هادية.",
          ),
        },
        {
          x: 75,
          y: 68.5,
          name: both("Film advance", "دراع الفيلم"),
          text: both(
            "One push of the thumb brings the next frame.",
            "زقّة واحدة بصباعك والصورة اللي بعدها جاهزة.",
          ),
        },
        {
          x: 24,
          y: 60,
          name: both("Rewind", "ترجيع الفيلم"),
          text: both(
            "After photo 36, wind the film back into its can here.",
            "بعد الصورة 36، لِف الفيلم من هنا ورجّعه علبته.",
          ),
        },
      ],
    },
    steps: {
      title: both("Loading a roll takes a minute", "ركّب الفيلم في دقيقة"),
      photo: halcyonBack,
      alt: both(
        "Halcyon 35 with its back open and a roll of film beside it",
        "هالسيون 35 وضهرها مفتوح وجنبها فيلم",
      ),
      list: [
        both(
          "Open the back and drop the film in on the left.",
          "افتح الضهر وحط الفيلم على الشمال.",
        ),
        both(
          "Pull the end across and tuck it into the spool on the right.",
          "اسحب طرف الفيلم ودخّله في البكرة اللي على اليمين.",
        ),
        both(
          "Close the back, wind twice, and you are at photo one.",
          "اقفل الضهر ولِف مرتين، وكده انت على أول صورة.",
        ),
      ],
    },
    details: [
      { name: names.film, value: both("Any 35mm roll", "أي فيلم 35 مللي") },
      {
        name: names.lens,
        value: both("40mm, f/2.8 to f/16", `40 مللي، من ${ltr("f/2.8")} إلى ${ltr("f/16")}`),
      },
      { name: names.shutter, value: handShutter },
      { name: names.focus, value: both("By hand, from 80 cm", "بإيدك، من 80 سم") },
      { name: names.battery, value: noBattery },
    ],
    inTheBox: [
      both("Halcyon 35 camera", "كاميرا هالسيون 35"),
      lensCap,
      strap,
      both(
        "A small card with settings for sun, shade and night",
        "كارت صغير فيه ظبط الشمس والضل والليل",
      ),
    ],
    questions: [
      {
        question: both("Which film fits?", "أركّب فيها فيلم إيه؟"),
        answer: both(
          "Any 35mm roll. If you shoot in daylight, start with Noon 200.",
          "أي فيلم 35 مللي. لو هتصوّر بالنهار، ابدأ بنون 200.",
        ),
      },
      {
        question: both("Does it measure the light for me?", "هي بتقيس النور لوحدها؟"),
        answer: both(
          "No. Use the card in the box, or the Lumen meter if you want to be exact.",
          "لأ. استخدم الكارت اللي في العلبة، أو مقياس لومن لو عايزها بالظبط.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["noon-200", "lumen-meter", "canvas-carry"],
  },
  "meridian-slr": {
    facts: [
      both("What you see is what the film gets", "اللي شايفه هو اللي هيطلع"),
      both("Change the lens, keep the camera", "غيّر العدسة والكاميرا هي هي"),
      both("Works without a battery", "شغالة من غير بطارية"),
    ],
    tryIt: exposure("Set it for this lane", "اظبطها على الحارة دي"),
    details: [
      { name: names.film, value: both("Any 35mm roll", "أي فيلم 35 مللي") },
      { name: names.lens, value: both("Every Meridian lens", "كل عدسات ميريديان") },
      { name: names.shutter, value: handShutter },
      { name: names.focus, value: both("By hand, through the lens", "بإيدك، وانت باصص من العدسة") },
      { name: names.battery, value: noBattery },
    ],
    inTheBox: [
      both("Meridian SLR body", "جسم كاميرا ميريديان"),
      both("Body cap", "غطا الجسم"),
      strap,
    ],
    questions: [
      {
        question: both("Does it come with a lens?", "بتيجي بعدسة؟"),
        answer: both(
          "No. Start with the Meridian 50mm. It is small, bright and not expensive.",
          "لأ. ابدأ بعدسة ميريديان 50 مللي. صغيرة، وبتدخّل نور كتير، وسعرها معقول.",
        ),
      },
      {
        question: both("Why does the view go dark when I press?", "ليه الدنيا بتضلّم لما بدوس؟"),
        answer: both(
          "A mirror inside lifts out of the way so the light can reach the film. It comes straight back.",
          "فيه مراية جوه بتترفع عشان النور يوصل للفيلم، وبترجع على طول.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-50", "meridian-135", "canvas-carry"],
  },
  "noon-200": {
    facts: [
      both("36 photos on every roll", "36 صورة في كل فيلم"),
      both("Made for sun", "معمول للشمس"),
      both("Fits any 35mm camera", "يركب في أي كاميرا 35 مللي"),
    ],
    tryIt: {
      kind: "views",
      title: both("Three photos on Noon 200", "تلات صور على نون 200"),
      text: both(
        "Reds and yellows come out a little warmer than life.",
        "الأحمر والأصفر بيطلعوا أدفى شوية من الحقيقة.",
      ),
      photo: oranges,
      alt: both("Oranges on a wooden cart", "برتقان على عربية خشب"),
      views: [
        {
          name: both("Noon", "الضهر"),
          text: both(
            "Hard sun is what this film likes best.",
            "الشمس الجامدة هي أكتر حاجة الفيلم ده بيحبها.",
          ),
          photo: oranges,
        },
        {
          name: both("Late sun", "آخر النهار"),
          text: both(
            "Low light turns wood and stone to gold.",
            "الشمس وهي نازلة بتخلّي الخشب والحجر دهب.",
          ),
          photo: tea,
        },
        {
          name: both("Sunset", "المغرب"),
          text: both("It still works, but open the lens wider.", "لسه ينفع، بس وسّع فتحة العدسة."),
          photo: gold,
        },
      ],
    },
    details: [
      { name: names.speed, value: both("200, for daylight", "200، لنور النهار") },
      { name: names.look, value: both("Warm colour, fine grain", "ألوان دافية وحبيبات ناعمة") },
      { name: names.photos, value: both("36 on a roll", "36 صورة في الفيلم") },
      { name: names.fits, value: both("Any 35mm camera", "أي كاميرا 35 مللي") },
    ],
    inTheBox: [
      both("One roll of film", "فيلم واحد"),
      both("A small can to keep it in", "علبة صغيرة تشيله فيها"),
    ],
    questions: [
      {
        question: both("Can I use it indoors?", "ينفع جوه البيت؟"),
        answer: both(
          "Near a window, yes. At night, take Midnight 800.",
          "جنب الشباك، آه. بالليل خد ميدنايت 800.",
        ),
      },
      {
        question: both("How do I keep it?", "أشيله فين؟"),
        answer: both(
          "Somewhere cool and dry. Never on the seat of a parked car.",
          "في مكان بارد وناشف. وأوعى تسيبه في عربية راكنة في الشمس.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["halcyon-35", "lumen-meter", "meridian-slr"],
  },
  "cedar-45": {
    facts: [
      both("Every sheet is a decision", "كل لوح بقرار"),
      both("Folds flat, like a box", "بتتطبق زي العلبة"),
      both("Sharp enough for a whole wall", "واضحة كفاية تملا حيطة"),
    ],
    tryIt: exposure("You get one sheet. Set it well.", "معاك لوح واحد. اظبطه صح."),
    parts: {
      title: {
        en: ["Four parts.", "All of them wood or brass."],
        ar: ["أربع حتت.", "كلها خشب ونحاس."],
      },
      photo: cedar,
      alt: both("Cedar wooden field camera with red bellows", "كاميرا سيدار الخشب بمنفاخ أحمر"),
      list: cedarParts,
    },
    details: [
      {
        name: names.film,
        value: both("4×5 inch sheets", `ألواح ${ltr("4×5")} بوصة`),
      },
      { name: names.photos, value: both("One at a time", "صورة واحدة في كل مرة") },
      { name: names.focus, value: both("On the ground glass", "على إزاز الفوكس") },
      { name: names.material, value: both("Cedar wood and brass", "خشب أرز ونحاس") },
      { name: names.battery, value: noBattery },
    ],
    inTheBox: [
      both("Cedar camera with its lens", "كاميرا سيدار بعدستها"),
      both("Two film holders", "اتنين حامل للأفلام"),
      both("Shutter cable", "كابل الشاتر"),
      both("A dark cloth to focus under", "قماشة سودا تظبط الفوكس تحتها"),
    ],
    questions: [
      {
        question: both("Can I hold it in my hands?", "ينفع أصوّر بيها وهي في إيدي؟"),
        answer: both("No. It needs a tripod every time.", "لأ. لازم ترايبود كل مرة."),
      },
      {
        question: both("Is it a good first camera?", "تنفع أول كاميرا؟"),
        answer: both(
          "Better as a second one. Learn with the Halcyon 35, then come back.",
          "أحسن تبقى التانية. اتعلّم على هالسيون 35 وبعدين ارجعلها.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["stilt-tripod", "lumen-meter", "boxwood-66"],
  },
  "meridian-50": {
    facts: [
      both("The one to start with", "أحسن بداية"),
      both("Opens to f/1.8 for dark rooms", `بتفتح لحد ${ltr("f/1.8")} للأماكن الضلمة`),
      both("Small enough to forget", "صغيرة لدرجة إنك تنسى إنها معاك"),
    ],
    tryIt: {
      kind: "views",
      title: both("Same spot, three lenses", "نفس المكان، بتلات عدسات"),
      text: both("Nobody moved. Only the lens changed.", "محدش اتحرك. العدسة بس اللي اتغيرت."),
      photo: noon,
      alt: lane,
      views: lensViews,
    },
    details: [
      { name: names.fits, value: both("Meridian SLR", "ميريديان إس إل آر") },
      {
        name: names.opening,
        value: both("f/1.8 to f/16", `من ${ltr("f/1.8")} إلى ${ltr("f/16")}`),
      },
      { name: names.closest, value: both("45 cm", "45 سم") },
      { name: names.bestFor, value: both("Everyday, evenings", "كل يوم، وبالليل") },
    ],
    inTheBox: [
      both("Meridian 50mm lens", "عدسة ميريديان 50 مللي"),
      lensCap,
      both("Rear cap", "غطا لورا"),
    ],
    questions: [
      {
        question: both("What does f/1.8 mean?", `يعني إيه ${ltr("f/1.8")}؟`),
        answer: both(
          "How wide the lens opens. A small number lets in more light and makes the background soft.",
          "العدسة بتفتح قد إيه. كل ما الرقم يصغر، النور يزيد والخلفية تنعم.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-slr", "midnight-800", "meridian-135"],
  },
  "boxwood-66": {
    facts: [
      both("Square photos, no turning", "صور مربعة، من غير ما تلفّها"),
      both("Hold it at your waist", "امسكها عند وسطك"),
      both("12 photos, so you choose well", "12 صورة، فبتختار صح"),
    ],
    tryIt: exposure("Look down, then set it", "بص لتحت وبعدين اظبطها"),
    details: [
      { name: names.film, value: both("120 roll film", "فيلم مقاس 120") },
      {
        name: names.photos,
        value: both("12, each 6×6 cm", `12 صورة، مقاس ${ltr("6×6")} سم`),
      },
      { name: names.shutter, value: handShutter },
      { name: names.focus, value: both("On a screen, from above", "على شاشة، من فوق") },
      { name: names.battery, value: noBattery },
    ],
    inTheBox: [
      both("Boxwood camera with its lens", "كاميرا بوكسوود بعدستها"),
      lensCap,
      both("One empty spool", "بكرة فاضية"),
      strap,
    ],
    questions: [
      {
        question: both("Does Noon 200 fit?", "نون 200 يركب فيها؟"),
        answer: both(
          "No. Noon 200 is 35mm film, and this camera takes the bigger 120 rolls.",
          "لأ. نون 200 فيلم 35 مللي، والكاميرا دي بتاخد أفلام 120 الأكبر.",
        ),
      },
      {
        question: both("Why is the picture reversed?", "ليه الصورة باينة معكوسة؟"),
        answer: both(
          "You see it in a mirror, so left and right swap. The photo itself comes out normal.",
          "عشان بتشوفها في مراية، فاليمين بيبقى شمال. الصورة نفسها بتطلع عادي.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["lumen-meter", "stilt-tripod", "canvas-carry"],
  },
  "lumen-meter": {
    facts: [
      both("Runs on light alone", "شغال بالنور بس"),
      both("One needle, one answer", "مؤشر واحد وإجابة واحدة"),
      both("Works with any camera", "بيمشي مع أي كاميرا"),
    ],
    tryIt: exposure("This is what the needle tells you", "ده اللي المؤشر بيقولهولك"),
    details: [
      { name: names.battery, value: both("None", "مش محتاج") },
      { name: names.speed, value: both("For film from 25 to 1600", "للأفلام من 25 إلى 1600") },
      { name: names.bestFor, value: both("Sun, shade, rooms", "الشمس والضل وجوه البيت") },
      { name: names.weight, value: both("As much as an egg", "قد بيضة") },
    ],
    inTheBox: [
      both("Lumen meter", "مقياس لومن"),
      both("Cord for your neck", "حبل رقبة"),
      both("Soft pouch", "كيس قماش ناعم"),
    ],
    questions: [
      {
        question: both("Where do I hold it?", "أحطه فين؟"),
        answer: both(
          "Next to your subject, with the white dome facing the camera.",
          "جنب اللي بتصوّره، والقبة البيضا باصّة للكاميرا.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["halcyon-35", "cedar-45", "boxwood-66"],
  },
  "postcard-instant": {
    facts: [
      both("One button", "زرار واحد"),
      both("The print is yours in minutes", "الصورة في إيدك في دقايق"),
      both("Flash inside", "الفلاش جواها"),
    ],
    tryIt: {
      kind: "views",
      title: both("Watch it appear", "اتفرّج على الصورة وهي بتظهر"),
      text: both(
        "The print comes out almost white. Then you wait.",
        "الصورة بتطلع بيضا تقريبًا، وانت تستنى.",
      ),
      photo: tea,
      alt: both("Tea with mint on a blue table", "شاي بالنعناع على ترابيزة زرقا"),
      views: [
        {
          name: both("Now", "دلوقتي"),
          text: both("Keep it out of the sun.", "ابعدها عن الشمس."),
          look: "undeveloped",
        },
        {
          name: both("1 minute", "بعد دقيقة"),
          text: both("Shapes first, colour later.", "الأشكال الأول، وبعدين الألوان."),
          look: "halfDeveloped",
        },
        {
          name: both("5 minutes", "بعد 5 دقايق"),
          text: both(
            "Done. Write the date on the white edge.",
            "خلصت. اكتب التاريخ على الحرف الأبيض.",
          ),
        },
      ],
    },
    details: [
      { name: names.film, value: both("Instant packs of 8", "علب فورية، 8 صور في العلبة") },
      { name: names.focus, value: both("Sharp from 1 metre", "واضح من أول متر") },
      { name: names.shutter, value: both("Automatic", "أوتوماتيك") },
      { name: names.battery, value: both("Inside the film pack", "جوه علبة الفيلم") },
    ],
    inTheBox: [both("Postcard camera", "كاميرا بوستكارد"), both("Wrist strap", "حزام إيد")],
    questions: [
      {
        question: both("Should I shake the print?", "أهزّ الصورة؟"),
        answer: both(
          "Please don't. Lay it face down and leave it alone.",
          "بلاش. حطها على وشها وسيبها.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["canvas-carry", "halcyon-35", "stilt-tripod"],
  },
  "meridian-135": {
    facts: [
      both("Brings the far end closer", "بتقرّب البعيد"),
      both("Makes backgrounds melt", "بتدوّب الخلفية"),
      both("Good for faces", "حلوة في البورتريه"),
    ],
    tryIt: {
      kind: "views",
      title: both("Same spot, three lenses", "نفس المكان، بتلات عدسات"),
      text: both("Nobody moved. Only the lens changed.", "محدش اتحرك. العدسة بس اللي اتغيرت."),
      photo: noon,
      alt: lane,
      views: lensViews,
    },
    details: [
      { name: names.fits, value: both("Meridian SLR", "ميريديان إس إل آر") },
      {
        name: names.opening,
        value: both("f/2.8 to f/16", `من ${ltr("f/2.8")} إلى ${ltr("f/16")}`),
      },
      { name: names.closest, value: both("1.5 metres", "متر ونص") },
      { name: names.bestFor, value: both("Faces, streets, stages", "الوشوش والشوارع والمسارح") },
    ],
    inTheBox: [
      both("Meridian 135mm lens", "عدسة ميريديان 135 مللي"),
      lensCap,
      both("Rear cap", "غطا لورا"),
      both("Hood that slides out", "واقي شمس بيتسحب"),
    ],
    questions: [
      {
        question: both("Do I need a tripod?", "محتاج ترايبود؟"),
        answer: both(
          "In sun, no. In low light, yes: a long lens also makes your shaking bigger.",
          "في الشمس لأ. في النور القليل آه، عشان العدسة الطويلة بتكبّر هزّة إيدك كمان.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-slr", "stilt-tripod", "meridian-50"],
  },
  "canvas-carry": {
    facts: [
      both("Keeps light rain out", "بتستحمل المطر الخفيف"),
      both("Opens with one hand", "بتتفتح بإيد واحدة"),
      both("Looks like a bag, not a camera bag", "شكلها شنطة عادية، مش شنطة كاميرا"),
    ],
    tryIt: {
      kind: "views",
      title: both("Pack for the light", "جهّزها على حسب النور"),
      text: both(
        "Same bag, three walks. Here is what we would put inside.",
        "نفس الشنطة وتلات مشاوير. ده اللي كنا هنحطه فيها.",
      ),
      photo: dawn,
      alt: lane,
      views: [
        {
          name: both("Dawn", "الفجر"),
          text: both(
            "Halcyon 35, Noon 200, and the tripod under your arm.",
            "هالسيون 35 ونون 200، والترايبود تحت دراعك.",
          ),
          photo: dawn,
        },
        {
          name: both("Noon", "الضهر"),
          text: both(
            "Meridian SLR, the 50mm, two rolls of Noon 200 and water.",
            "ميريديان إس إل آر وعدسة 50 مللي وفيلمين نون 200 وإزازة مية.",
          ),
          photo: noon,
        },
        {
          name: both("Night", "بالليل"),
          text: both(
            "Meridian SLR, the 50mm and a roll of Midnight 800. Nothing else.",
            "ميريديان إس إل آر وعدسة 50 مللي وفيلم ميدنايت 800. وبس.",
          ),
          photo: night,
        },
      ],
    },
    details: [
      {
        name: names.fits,
        value: both("One camera, two lenses, film", "كاميرا وعدستين وأفلام"),
      },
      { name: names.material, value: both("Waxed canvas, leather", "قماش مشمّع وجلد") },
      { name: names.weight, value: both("700 grams, empty", "700 جرام وهي فاضية") },
    ],
    inTheBox: [
      both("Canvas Carry bag", "شنطة كانفاس كاري"),
      both("Shoulder strap", "حزام كتف"),
      both("Two soft dividers", "فاصلين طريين"),
    ],
    questions: [
      {
        question: both("Can I wash it?", "ينفع أغسلها؟"),
        answer: both(
          "Wipe it with a damp cloth. A washing machine takes the wax off.",
          "امسحها بقماشة مبلولة شوية. الغسالة بتشيل الشمع.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-slr", "meridian-50", "noon-200"],
  },
  "midnight-800": {
    facts: [
      both("Sees by one lamp", "بيشوف بلمبة واحدة"),
      both("Grain you can feel", "حبيبات تحس إنك هتلمسها"),
      both("36 photos on every roll", "36 صورة في كل فيلم"),
    ],
    tryIt: {
      kind: "views",
      title: both("The street, without colour", "الشارع من غير ألوان"),
      text: both(
        "Take the colour away and the light does all the talking.",
        "شيل الألوان، والنور يتكلم لوحده.",
      ),
      photo: night,
      alt: both("A street in old Cairo at night", "شارع في القاهرة القديمة بالليل"),
      views: [
        {
          name: both("Your eyes", "عينك"),
          text: both("Blue door, amber lamp.", "باب أزرق ولمبة صفرا."),
        },
        {
          name: both("The film", "الفيلم"),
          text: both("Only light and shadow are left.", "مفيش غير النور والضل."),
          look: "blackAndWhite",
        },
        {
          name: both("After rain", "بعد المطر"),
          text: both(
            "Wet stone doubles every lamp. Look for the cat.",
            "الحجر المبلول بيخلّي اللمبة اتنين. دوّر على القطة.",
          ),
          photo: street,
        },
      ],
    },
    details: [
      { name: names.speed, value: both("800, for low light", "800، للنور القليل") },
      {
        name: names.look,
        value: both("Black and white, strong grain", "أبيض وأسود بحبيبات قوية"),
      },
      { name: names.photos, value: both("36 on a roll", "36 صورة في الفيلم") },
      { name: names.fits, value: both("Any 35mm camera", "أي كاميرا 35 مللي") },
    ],
    inTheBox: [
      both("One roll of film", "فيلم واحد"),
      both("A small can to keep it in", "علبة صغيرة تشيله فيها"),
    ],
    questions: [
      {
        question: both("Can I use it in the sun?", "ينفع في الشمس؟"),
        answer: both(
          "You can, but close the lens all the way. Noon 200 is happier there.",
          "ينفع، بس ضيّق العدسة على الآخر. نون 200 هيبقى مرتاح أكتر هناك.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-50", "halcyon-35", "stilt-tripod"],
  },
  "stilt-tripod": {
    facts: [
      both("As long as your forearm when folded", "قد دراعك وهو مقفول"),
      both("Up to your chest when open", "يوصل لصدرك وهو مفتوح"),
      both("Turns in every direction", "بيلف في كل اتجاه"),
    ],
    tryIt: {
      kind: "views",
      title: both("A quarter of a second", "ربع ثانية"),
      text: both(
        "At dawn the shutter stays open that long. Your hands cannot.",
        "في الفجر الشاتر بيفضل مفتوح كل ده، وإيدك مش هتثبت.",
      ),
      photo: dawn,
      alt: lane,
      views: [
        {
          name: both("In your hands", "في إيدك"),
          text: both("Even your heartbeat shows.", "حتى دقة قلبك هتبان."),
          look: "shaken",
        },
        {
          name: both("On the tripod", "على الترايبود"),
          text: both("Every stone is where you left it.", "كل حجر في مكانه."),
        },
      ],
    },
    details: [
      { name: names.fits, value: both("Every camera here", "كل الكاميرات اللي هنا") },
      { name: names.weight, value: both("1.1 kilograms", "1.1 كيلو") },
      { name: names.material, value: both("Aluminium", "ألومنيوم") },
      {
        name: names.bestFor,
        value: both("Dawn, night, long lenses", "الفجر والليل والعدسات الطويلة"),
      },
    ],
    inTheBox: [
      both("Stilt tripod", "ترايبود ستيلت"),
      both("Quick plate", "قاعدة تركيب سريعة"),
      both("Carry sleeve", "جراب للشيل"),
    ],
    questions: [
      {
        question: both("Will it hold the Cedar?", "يستحمل كاميرا سيدار؟"),
        answer: both(
          "Yes. Keep the legs wide and hang your bag from the middle.",
          "آه. افتح رجليه على الآخر وعلّق شنطتك في النص.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["cedar-45", "meridian-135", "midnight-800"],
  },
};
