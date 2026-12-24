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
  shutter: both("Shutter", "الغالق"),
  focus: both("Focus", "التركيز"),
  battery: both("Battery", "البطارية"),
  fits: both("Fits", "تناسب"),
  opening: both("Opening", "الفتحة"),
  closest: both("Closest", "أقرب مسافة"),
  bestFor: both("Best for", "الأنسب لـ"),
  speed: both("Speed", "الحساسية"),
  look: both("Look", "الطابع"),
  weight: both("Weight", "الوزن"),
  material: both("Material", "الخامة"),
};

const lensCap = both("Lens cap", "غطاء العدسة");
const strap = both("Neck strap", "حزام للرقبة");
const noBattery = both("None", "لا تحتاج");
const handShutter = both(
  "1/30 to 1/500, and as long as you hold it",
  `من ${ltr("1/30")} إلى ${ltr("1/500")}، أو ما دمت ضاغطًا`,
);
const canIBuyIt = {
  question: both("Can I really buy it?", "هل يمكنني الشراء فعلًا؟"),
  answer: both(
    "No. Kadr is an invented shop. Nothing is charged and nothing is sent.",
    "لا. كادر متجر من وحي الخيال. لن يُخصم أي مبلغ ولن يُرسل شيء.",
  ),
};

const lane = both("A lane in old Cairo", "حارة في القاهرة القديمة");

const exposure = (en: string, ar: string): TryIt => ({
  kind: "exposure",
  title: both(en, ar),
  text: both(
    "Two controls decide every photo. Move them until the needle sits in the middle.",
    "شيئان يحددان كل صورة. حرّكهما حتى يقف المؤشر في المنتصف.",
  ),
});

const lensViews: View[] = [
  {
    name: both("40mm", "40 مم"),
    text: both("The whole lane, as you walk into it.", "الحارة كلها، كما تراها وأنت تدخلها."),
  },
  {
    name: both("50mm", "50 مم"),
    text: both("About what your eye rests on.", "تقريبًا ما تستقر عليه عينك."),
    zoom: 1.25,
  },
  {
    name: both("135mm", "135 مم"),
    text: both(
      "The far end of the lane, without taking a step.",
      "آخر الحارة، من دون أن تخطو خطوة.",
    ),
    zoom: 3.375,
  },
];

export const cedarParts: Part[] = [
  {
    x: 31,
    y: 31,
    name: both("Ground glass", "زجاج التركيز"),
    text: both(
      "The picture appears here upside down, as big as the film. Many people focus it with a magnifier.",
      "تظهر الصورة هنا مقلوبة وبحجم الفيلم نفسه. كثيرون يضبطون وضوحها بعدسة مكبّرة.",
    ),
  },
  {
    x: 42,
    y: 50,
    name: both("Bellows", "المنفاخ"),
    text: both(
      "Slide the front forward and near things become sharp. Slide it back for the horizon.",
      "حرّك الواجهة للأمام فيتضح القريب، وأعدها للخلف فيتضح الأفق.",
    ),
  },
  {
    x: 63,
    y: 49,
    name: both("Lens", "العدسة"),
    text: both(
      "It has its own shutter. You cock it, wait for the moment, and press the cable.",
      "لها غالق خاص بها. تجهّزه وتنتظر اللحظة ثم تضغط الكابل.",
    ),
  },
  {
    x: 52,
    y: 84,
    name: both("Wooden bed", "القاعدة الخشبية"),
    text: both(
      "The whole camera folds down into it and closes like a box.",
      "تنطوي الكاميرا كلها داخلها وتُغلق مثل صندوق.",
    ),
  },
];

export const productPages: Partial<Record<string, ProductPage>> = {
  "halcyon-35": {
    facts: [
      both("Needs no battery, ever", "لا تحتاج إلى بطارية أبدًا"),
      both("Fits in a coat pocket", "تدخل في جيب المعطف"),
      both("Quiet enough for a library", "هادئة حتى في المكتبة"),
    ],
    morePhotos: [
      { photo: halcyonTop, alt: both("From above", "من الأعلى") },
      { photo: halcyonBack, alt: both("With the back open", "والظهر مفتوح") },
      { photo: window, alt: both("On a window sill", "على حافة النافذة"), low: true },
    ],
    tryIt: exposure("Try it before you hold it", "جرّبها قبل أن تمسكها"),
    parts: {
      title: { en: ["Five parts.", "No menus."], ar: ["خمسة أجزاء.", "بلا قوائم."] },
      photo: halcyonTop,
      alt: both("Halcyon 35 seen from above", "هالسيون 35 من الأعلى"),
      list: [
        {
          x: 50,
          y: 41,
          name: both("Focus ring", "حلقة التركيز"),
          text: both(
            "Turn it until the two pictures in the viewfinder become one.",
            "أدرها حتى تصبح الصورتان في محدد المنظر صورة واحدة.",
          ),
        },
        {
          x: 63,
          y: 60,
          name: both("Shutter speed", "سرعة الغالق"),
          text: both(
            "How long the film sees light: from 1/30 of a second to 1/500.",
            `المدة التي يرى فيها الفيلم الضوء: من ${ltr("1/30")} إلى ${ltr("1/500")} من الثانية.`,
          ),
        },
        {
          x: 70.5,
          y: 54.5,
          name: both("Shutter button", "زر الغالق"),
          text: both(
            "Press slowly. You will hear one quiet click.",
            "اضغط ببطء، وستسمع نقرة واحدة هادئة.",
          ),
        },
        {
          x: 75,
          y: 68.5,
          name: both("Film advance", "ذراع تقديم الفيلم"),
          text: both(
            "One push of the thumb brings the next frame.",
            "دفعة واحدة بالإبهام تجهّز الصورة التالية.",
          ),
        },
        {
          x: 24,
          y: 60,
          name: both("Rewind", "إرجاع الفيلم"),
          text: both(
            "After photo 36, wind the film back into its can here.",
            "بعد الصورة 36، أعد لفّ الفيلم إلى علبته من هنا.",
          ),
        },
      ],
    },
    steps: {
      title: both("Loading a roll takes a minute", "تركيب الفيلم في دقيقة"),
      photo: halcyonBack,
      alt: both(
        "Halcyon 35 with its back open and a roll of film beside it",
        "هالسيون 35 وظهرها مفتوح وبجانبها فيلم",
      ),
      list: [
        both(
          "Open the back and drop the film in on the left.",
          "افتح الظهر وضع الفيلم في الجهة اليسرى.",
        ),
        both(
          "Pull the end across and tuck it into the spool on the right.",
          "اسحب طرف الفيلم وأدخله في البكرة اليمنى.",
        ),
        both(
          "Close the back, wind twice, and you are at photo one.",
          "أغلق الظهر ولفّ مرتين، وها أنت عند الصورة الأولى.",
        ),
      ],
    },
    details: [
      { name: names.film, value: both("Any 35mm roll", "أي فيلم 35 مم") },
      {
        name: names.lens,
        value: both("40mm, f/2.8 to f/16", `40 مم، من ${ltr("f/2.8")} إلى ${ltr("f/16")}`),
      },
      { name: names.shutter, value: handShutter },
      { name: names.focus, value: both("By hand, from 80 cm", "يدوي، من 80 سم") },
      { name: names.battery, value: noBattery },
    ],
    inTheBox: [
      both("Halcyon 35 camera", "كاميرا هالسيون 35"),
      lensCap,
      strap,
      both(
        "A small card with settings for sun, shade and night",
        "بطاقة صغيرة بإعدادات الشمس والظل والليل",
      ),
    ],
    questions: [
      {
        question: both("Which film fits?", "أي فيلم يناسبها؟"),
        answer: both(
          "Any 35mm roll. If you shoot in daylight, start with Noon 200.",
          "أي فيلم 35 مم. إن كنت تصوّر في النهار فابدأ بنون 200.",
        ),
      },
      {
        question: both("Does it measure the light for me?", "هل تقيس الضوء بدلًا مني؟"),
        answer: both(
          "No. Use the card in the box, or the Lumen meter if you want to be exact.",
          "لا. استخدم البطاقة الموجودة في العلبة، أو مقياس لومن إن أردت الدقة.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["noon-200", "lumen-meter", "canvas-carry"],
  },
  "meridian-slr": {
    facts: [
      both("What you see is what the film gets", "ما تراه هو ما يصل إلى الفيلم"),
      both("Change the lens, keep the camera", "غيّر العدسة وأبقِ الكاميرا"),
      both("Works without a battery", "تعمل بلا بطارية"),
    ],
    tryIt: exposure("Set it for this lane", "اضبطها لهذه الحارة"),
    details: [
      { name: names.film, value: both("Any 35mm roll", "أي فيلم 35 مم") },
      { name: names.lens, value: both("Every Meridian lens", "كل عدسات ميريديان") },
      { name: names.shutter, value: handShutter },
      { name: names.focus, value: both("By hand, through the lens", "يدوي، من خلال العدسة") },
      { name: names.battery, value: noBattery },
    ],
    inTheBox: [
      both("Meridian SLR body", "جسم كاميرا ميريديان"),
      both("Body cap", "غطاء الجسم"),
      strap,
    ],
    questions: [
      {
        question: both("Does it come with a lens?", "هل تأتي مع عدسة؟"),
        answer: both(
          "No. Start with the Meridian 50mm. It is small, bright and not expensive.",
          "لا. ابدأ بعدسة ميريديان 50 مم، فهي صغيرة ومضيئة وسعرها معقول.",
        ),
      },
      {
        question: both("Why does the view go dark when I press?", "لماذا يظلم المنظر عندما أضغط؟"),
        answer: both(
          "A mirror inside lifts out of the way so the light can reach the film. It comes straight back.",
          "ترتفع مرآة في الداخل ليصل الضوء إلى الفيلم، ثم تعود فورًا.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-50", "meridian-135", "canvas-carry"],
  },
  "noon-200": {
    facts: [
      both("36 photos on every roll", "36 صورة في كل فيلم"),
      both("Made for sun", "مصنوع للشمس"),
      both("Fits any 35mm camera", "يناسب أي كاميرا 35 مم"),
    ],
    tryIt: {
      kind: "views",
      title: both("Three photos on Noon 200", "ثلاث صور على نون 200"),
      text: both(
        "Reds and yellows come out a little warmer than life.",
        "يخرج الأحمر والأصفر أدفأ قليلًا من الواقع.",
      ),
      photo: oranges,
      alt: both("Oranges on a wooden cart", "برتقال على عربة خشبية"),
      views: [
        {
          name: both("Noon", "الظهر"),
          text: both(
            "Hard sun is what this film likes best.",
            "الشمس القوية هي أكثر ما يحبه هذا الفيلم.",
          ),
          photo: oranges,
        },
        {
          name: both("Late sun", "آخر النهار"),
          text: both(
            "Low light turns wood and stone to gold.",
            "الضوء المنخفض يحوّل الخشب والحجر إلى ذهب.",
          ),
          photo: tea,
        },
        {
          name: both("Sunset", "الغروب"),
          text: both(
            "It still works, but open the lens wider.",
            "ما زال يعمل، لكن وسّع فتحة العدسة.",
          ),
          photo: gold,
        },
      ],
    },
    details: [
      { name: names.speed, value: both("200, for daylight", "200، لضوء النهار") },
      { name: names.look, value: both("Warm colour, fine grain", "ألوان دافئة وحبيبات ناعمة") },
      { name: names.photos, value: both("36 on a roll", "36 صورة في الفيلم") },
      { name: names.fits, value: both("Any 35mm camera", "أي كاميرا 35 مم") },
    ],
    inTheBox: [
      both("One roll of film", "فيلم واحد"),
      both("A small can to keep it in", "علبة صغيرة لحفظه"),
    ],
    questions: [
      {
        question: both("Can I use it indoors?", "هل أستخدمه في الداخل؟"),
        answer: both(
          "Near a window, yes. At night, take Midnight 800.",
          "بجانب نافذة، نعم. أما في الليل فخذ ميدنايت 800.",
        ),
      },
      {
        question: both("How do I keep it?", "كيف أحفظه؟"),
        answer: both(
          "Somewhere cool and dry. Never on the seat of a parked car.",
          "في مكان بارد وجاف، ولا تتركه أبدًا في سيارة تحت الشمس.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["halcyon-35", "lumen-meter", "meridian-slr"],
  },
  "cedar-45": {
    facts: [
      both("Every sheet is a decision", "كل لوح قرار"),
      both("Folds flat, like a box", "تُطوى مثل صندوق"),
      both("Sharp enough for a whole wall", "واضحة بما يكفي لحائط كامل"),
    ],
    tryIt: exposure("You get one sheet. Set it well.", "معك لوح واحد. اضبطه جيدًا."),
    parts: {
      title: {
        en: ["Four parts.", "All of them wood or brass."],
        ar: ["أربعة أجزاء.", "من خشب ونحاس."],
      },
      photo: cedar,
      alt: both("Cedar wooden field camera with red bellows", "كاميرا سيدار الخشبية بمنفاخ أحمر"),
      list: cedarParts,
    },
    details: [
      {
        name: names.film,
        value: both("4×5 inch sheets", `ألواح ${ltr("4×5")} بوصة`),
      },
      { name: names.photos, value: both("One at a time", "صورة واحدة في كل مرة") },
      { name: names.focus, value: both("On the ground glass", "على زجاج التركيز") },
      { name: names.material, value: both("Cedar wood and brass", "خشب الأرز والنحاس") },
      { name: names.battery, value: noBattery },
    ],
    inTheBox: [
      both("Cedar camera with its lens", "كاميرا سيدار مع عدستها"),
      both("Two film holders", "حاملان للأفلام"),
      both("Shutter cable", "كابل الغالق"),
      both("A dark cloth to focus under", "قطعة قماش داكنة لضبط الوضوح تحتها"),
    ],
    questions: [
      {
        question: both("Can I hold it in my hands?", "هل أستطيع حملها بيدي؟"),
        answer: both("No. It needs a tripod every time.", "لا. تحتاج إلى حامل في كل مرة."),
      },
      {
        question: both("Is it a good first camera?", "هل تصلح كأول كاميرا؟"),
        answer: both(
          "Better as a second one. Learn with the Halcyon 35, then come back.",
          "الأفضل أن تكون الثانية. تعلّم على هالسيون 35 ثم عد إليها.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["stilt-tripod", "lumen-meter", "boxwood-66"],
  },
  "meridian-50": {
    facts: [
      both("The one to start with", "الأنسب للبداية"),
      both("Opens to f/1.8 for dark rooms", `تفتح حتى ${ltr("f/1.8")} للغرف المعتمة`),
      both("Small enough to forget", "صغيرة حتى تنسى أنها معك"),
    ],
    tryIt: {
      kind: "views",
      title: both("Same spot, three lenses", "من المكان نفسه، بثلاث عدسات"),
      text: both("Nobody moved. Only the lens changed.", "لم يتحرك أحد. العدسة فقط هي التي تغيّرت."),
      photo: noon,
      alt: lane,
      views: lensViews,
    },
    details: [
      { name: names.fits, value: both("Meridian SLR", "ميريديان العاكسة") },
      {
        name: names.opening,
        value: both("f/1.8 to f/16", `من ${ltr("f/1.8")} إلى ${ltr("f/16")}`),
      },
      { name: names.closest, value: both("45 cm", "45 سم") },
      { name: names.bestFor, value: both("Everyday, evenings", "كل يوم، والمساء") },
    ],
    inTheBox: [
      both("Meridian 50mm lens", "عدسة ميريديان 50 مم"),
      lensCap,
      both("Rear cap", "غطاء خلفي"),
    ],
    questions: [
      {
        question: both("What does f/1.8 mean?", `ماذا يعني ${ltr("f/1.8")}؟`),
        answer: both(
          "How wide the lens opens. A small number lets in more light and makes the background soft.",
          "مدى اتساع فتحة العدسة. الرقم الأصغر يُدخل ضوءًا أكثر ويجعل الخلفية ناعمة.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-slr", "midnight-800", "meridian-135"],
  },
  "boxwood-66": {
    facts: [
      both("Square photos, no turning", "صور مربعة بلا تدوير"),
      both("Hold it at your waist", "احملها عند خصرك"),
      both("12 photos, so you choose well", "12 صورة، فتختار جيدًا"),
    ],
    tryIt: exposure("Look down, then set it", "انظر إلى الأسفل ثم اضبطها"),
    details: [
      { name: names.film, value: both("120 roll film", "فيلم مقاس 120") },
      {
        name: names.photos,
        value: both("12, each 6×6 cm", `12 صورة، مقاس ${ltr("6×6")} سم`),
      },
      { name: names.shutter, value: handShutter },
      { name: names.focus, value: both("On a screen, from above", "على شاشة، من الأعلى") },
      { name: names.battery, value: noBattery },
    ],
    inTheBox: [
      both("Boxwood camera with its lens", "كاميرا بوكسوود مع عدستها"),
      lensCap,
      both("One empty spool", "بكرة فارغة"),
      strap,
    ],
    questions: [
      {
        question: both("Does Noon 200 fit?", "هل يناسبها نون 200؟"),
        answer: both(
          "No. Noon 200 is 35mm film, and this camera takes the bigger 120 rolls.",
          "لا. نون 200 فيلم 35 مم، وهذه الكاميرا تستخدم أفلام 120 الأكبر.",
        ),
      },
      {
        question: both("Why is the picture reversed?", "لماذا تظهر الصورة معكوسة؟"),
        answer: both(
          "You see it in a mirror, so left and right swap. The photo itself comes out normal.",
          "لأنك تراها في مرآة، فيتبدّل اليمين واليسار. أما الصورة نفسها فتخرج طبيعية.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["lumen-meter", "stilt-tripod", "canvas-carry"],
  },
  "lumen-meter": {
    facts: [
      both("Runs on light alone", "يعمل بالضوء وحده"),
      both("One needle, one answer", "مؤشر واحد وإجابة واحدة"),
      both("Works with any camera", "يعمل مع أي كاميرا"),
    ],
    tryIt: exposure("This is what the needle tells you", "هذا ما يقوله لك المؤشر"),
    details: [
      { name: names.battery, value: both("None", "لا يحتاج") },
      { name: names.speed, value: both("For film from 25 to 1600", "للأفلام من 25 إلى 1600") },
      { name: names.bestFor, value: both("Sun, shade, rooms", "الشمس والظل والغرف") },
      { name: names.weight, value: both("As much as an egg", "وزن بيضة") },
    ],
    inTheBox: [
      both("Lumen meter", "مقياس لومن"),
      both("Cord for your neck", "حبل للرقبة"),
      both("Soft pouch", "كيس ناعم"),
    ],
    questions: [
      {
        question: both("Where do I hold it?", "أين أضعه؟"),
        answer: both(
          "Next to your subject, with the white dome facing the camera.",
          "بجانب ما تصوّره، والقبة البيضاء باتجاه الكاميرا.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["halcyon-35", "cedar-45", "boxwood-66"],
  },
  "postcard-instant": {
    facts: [
      both("One button", "زر واحد"),
      both("The print is yours in minutes", "الصورة في يدك خلال دقائق"),
      both("Flash inside", "الفلاش مدمج"),
    ],
    tryIt: {
      kind: "views",
      title: both("Watch it appear", "شاهد الصورة وهي تظهر"),
      text: both(
        "The print comes out almost white. Then you wait.",
        "تخرج الصورة شبه بيضاء، ثم تنتظر.",
      ),
      photo: tea,
      alt: both("Tea with mint on a blue table", "شاي بالنعناع على طاولة زرقاء"),
      views: [
        {
          name: both("Now", "الآن"),
          text: both("Keep it out of the sun.", "أبعدها عن الشمس."),
          look: "undeveloped",
        },
        {
          name: both("1 minute", "بعد دقيقة"),
          text: both("Shapes first, colour later.", "الأشكال أولًا، ثم الألوان."),
          look: "halfDeveloped",
        },
        {
          name: both("5 minutes", "بعد 5 دقائق"),
          text: both(
            "Done. Write the date on the white edge.",
            "انتهت. اكتب التاريخ على الحافة البيضاء.",
          ),
        },
      ],
    },
    details: [
      { name: names.film, value: both("Instant packs of 8", "علب فورية من 8 صور") },
      { name: names.focus, value: both("Sharp from 1 metre", "واضحة من متر واحد") },
      { name: names.shutter, value: both("Automatic", "تلقائي") },
      { name: names.battery, value: both("Inside the film pack", "داخل علبة الفيلم") },
    ],
    inTheBox: [both("Postcard camera", "كاميرا بوستكارد"), both("Wrist strap", "حزام للمعصم")],
    questions: [
      {
        question: both("Should I shake the print?", "هل أهزّ الصورة؟"),
        answer: both(
          "Please don't. Lay it face down and leave it alone.",
          "لا داعي. ضعها على وجهها واتركها.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["canvas-carry", "halcyon-35", "stilt-tripod"],
  },
  "meridian-135": {
    facts: [
      both("Brings the far end closer", "تقرّب البعيد"),
      both("Makes backgrounds melt", "تجعل الخلفية تذوب"),
      both("Good for faces", "جميلة مع الوجوه"),
    ],
    tryIt: {
      kind: "views",
      title: both("Same spot, three lenses", "من المكان نفسه، بثلاث عدسات"),
      text: both("Nobody moved. Only the lens changed.", "لم يتحرك أحد. العدسة فقط هي التي تغيّرت."),
      photo: noon,
      alt: lane,
      views: lensViews,
    },
    details: [
      { name: names.fits, value: both("Meridian SLR", "ميريديان العاكسة") },
      {
        name: names.opening,
        value: both("f/2.8 to f/16", `من ${ltr("f/2.8")} إلى ${ltr("f/16")}`),
      },
      { name: names.closest, value: both("1.5 metres", "متر ونصف") },
      { name: names.bestFor, value: both("Faces, streets, stages", "الوجوه والشوارع والمسارح") },
    ],
    inTheBox: [
      both("Meridian 135mm lens", "عدسة ميريديان 135 مم"),
      lensCap,
      both("Rear cap", "غطاء خلفي"),
      both("Hood that slides out", "واقي شمس منزلق"),
    ],
    questions: [
      {
        question: both("Do I need a tripod?", "هل أحتاج إلى حامل؟"),
        answer: both(
          "In sun, no. In low light, yes: a long lens also makes your shaking bigger.",
          "في الشمس لا. وفي الضوء الخافت نعم، لأن العدسة الطويلة تكبّر اهتزاز يدك أيضًا.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-slr", "stilt-tripod", "meridian-50"],
  },
  "canvas-carry": {
    facts: [
      both("Keeps light rain out", "تصدّ المطر الخفيف"),
      both("Opens with one hand", "تُفتح بيد واحدة"),
      both("Looks like a bag, not a camera bag", "تبدو حقيبة عادية لا حقيبة كاميرا"),
    ],
    tryIt: {
      kind: "views",
      title: both("Pack for the light", "احزمها حسب الضوء"),
      text: both(
        "Same bag, three walks. Here is what we would put inside.",
        "الحقيبة نفسها وثلاث جولات. هذا ما نضعه فيها.",
      ),
      photo: dawn,
      alt: lane,
      views: [
        {
          name: both("Dawn", "الفجر"),
          text: both(
            "Halcyon 35, Noon 200, and the tripod under your arm.",
            "هالسيون 35 ونون 200، والحامل تحت ذراعك.",
          ),
          photo: dawn,
        },
        {
          name: both("Noon", "الظهر"),
          text: both(
            "Meridian SLR, the 50mm, two rolls of Noon 200 and water.",
            "ميريديان العاكسة وعدسة 50 مم وفيلمان نون 200 وماء.",
          ),
          photo: noon,
        },
        {
          name: both("Night", "الليل"),
          text: both(
            "Meridian SLR, the 50mm and a roll of Midnight 800. Nothing else.",
            "ميريديان العاكسة وعدسة 50 مم وفيلم ميدنايت 800. لا شيء غير ذلك.",
          ),
          photo: night,
        },
      ],
    },
    details: [
      {
        name: names.fits,
        value: both("One camera, two lenses, film", "كاميرا وعدستان وأفلام"),
      },
      { name: names.material, value: both("Waxed canvas, leather", "قماش مشمّع وجلد") },
      { name: names.weight, value: both("700 grams, empty", "700 غرام وهي فارغة") },
    ],
    inTheBox: [
      both("Canvas Carry bag", "حقيبة كانفاس كاري"),
      both("Shoulder strap", "حزام للكتف"),
      both("Two soft dividers", "فاصلان ناعمان"),
    ],
    questions: [
      {
        question: both("Can I wash it?", "هل يمكن غسلها؟"),
        answer: both(
          "Wipe it with a damp cloth. A washing machine takes the wax off.",
          "امسحها بقطعة قماش رطبة. الغسالة تزيل الشمع.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-slr", "meridian-50", "noon-200"],
  },
  "midnight-800": {
    facts: [
      both("Sees by one lamp", "يرى بضوء مصباح واحد"),
      both("Grain you can feel", "حبيبات تكاد تلمسها"),
      both("36 photos on every roll", "36 صورة في كل فيلم"),
    ],
    tryIt: {
      kind: "views",
      title: both("The street, without colour", "الشارع بلا ألوان"),
      text: both(
        "Take the colour away and the light does all the talking.",
        "اترك الألوان، فيتكلم الضوء وحده.",
      ),
      photo: night,
      alt: both("A street in old Cairo at night", "شارع في القاهرة القديمة ليلًا"),
      views: [
        {
          name: both("Your eyes", "عينك"),
          text: both("Blue door, amber lamp.", "باب أزرق ومصباح كهرماني."),
        },
        {
          name: both("The film", "الفيلم"),
          text: both("Only light and shadow are left.", "لا يبقى إلا الضوء والظل."),
          look: "blackAndWhite",
        },
        {
          name: both("After rain", "بعد المطر"),
          text: both(
            "Wet stone doubles every lamp. Look for the cat.",
            "الحجر المبلل يضاعف كل مصباح. ابحث عن القطة.",
          ),
          photo: street,
        },
      ],
    },
    details: [
      { name: names.speed, value: both("800, for low light", "800، للضوء الخافت") },
      {
        name: names.look,
        value: both("Black and white, strong grain", "أبيض وأسود بحبيبات قوية"),
      },
      { name: names.photos, value: both("36 on a roll", "36 صورة في الفيلم") },
      { name: names.fits, value: both("Any 35mm camera", "أي كاميرا 35 مم") },
    ],
    inTheBox: [
      both("One roll of film", "فيلم واحد"),
      both("A small can to keep it in", "علبة صغيرة لحفظه"),
    ],
    questions: [
      {
        question: both("Can I use it in the sun?", "هل أستخدمه في الشمس؟"),
        answer: both(
          "You can, but close the lens all the way. Noon 200 is happier there.",
          "يمكنك ذلك، لكن أغلق العدسة إلى أقصى حد. نون 200 أنسب هناك.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["meridian-50", "halcyon-35", "stilt-tripod"],
  },
  "stilt-tripod": {
    facts: [
      both("As long as your forearm when folded", "بطول ساعدك عند طيّه"),
      both("Up to your chest when open", "يصل إلى صدرك عند فتحه"),
      both("Turns in every direction", "يدور في كل اتجاه"),
    ],
    tryIt: {
      kind: "views",
      title: both("A quarter of a second", "ربع ثانية"),
      text: both(
        "At dawn the shutter stays open that long. Your hands cannot.",
        "عند الفجر يبقى الغالق مفتوحًا كل هذه المدة، ويدك لا تثبت.",
      ),
      photo: dawn,
      alt: lane,
      views: [
        {
          name: both("In your hands", "في يدك"),
          text: both("Even your heartbeat shows.", "حتى نبضك يظهر في الصورة."),
          look: "shaken",
        },
        {
          name: both("On the tripod", "على الحامل"),
          text: both("Every stone is where you left it.", "كل حجر في مكانه."),
        },
      ],
    },
    details: [
      { name: names.fits, value: both("Every camera here", "كل الكاميرات هنا") },
      { name: names.weight, value: both("1.1 kilograms", "1.1 كيلوغرام") },
      { name: names.material, value: both("Aluminium", "ألومنيوم") },
      {
        name: names.bestFor,
        value: both("Dawn, night, long lenses", "الفجر والليل والعدسات الطويلة"),
      },
    ],
    inTheBox: [
      both("Stilt tripod", "حامل ستيلت"),
      both("Quick plate", "قاعدة تثبيت سريعة"),
      both("Carry sleeve", "غلاف للحمل"),
    ],
    questions: [
      {
        question: both("Will it hold the Cedar?", "هل يحمل كاميرا سيدار؟"),
        answer: both(
          "Yes. Keep the legs wide and hang your bag from the middle.",
          "نعم. باعد بين الأرجل وعلّق حقيبتك في المنتصف.",
        ),
      },
      canIBuyIt,
    ],
    goesWellWith: ["cedar-45", "meridian-135", "midnight-800"],
  },
};
