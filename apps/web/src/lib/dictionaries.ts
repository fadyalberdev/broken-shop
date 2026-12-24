import type { Language } from "./languages";

const en = {
  shopName: "Kadr",
  headline: "Cameras for people who take their time",
  intro: "An invented shop for shooting on film. Nothing here is really for sale.",
  products: "Products",
  allProducts: "All products",
  categories: { cameras: "Camera", lenses: "Lens", film: "Film", gear: "Gear" },
  photoComing: "Photo coming soon",
  emptyShop: "The shelves are empty right now",
  loading: "Loading the shop…",
  wakingUp: "Our free server is waking up. This can take a few seconds.",
  errorTitle: "We can't reach the shop right now",
  errorText: "The server did not answer. Please try again in a moment.",
  tryAgain: "Try again",
  notFoundTitle: "This page is not in the shop",
  notFoundText: "The address may be wrong, or the product may be gone.",
  skipToContent: "Skip to content",
  footer: "Kadr is an invented shop, built for practising how to find and fix bugs.",
  photoCredit: "The product photos were made with AI.",
};

/** Missing a key here is a type error, so a label can never exist in one language only. */
const ar: typeof en = {
  shopName: "كادر",
  headline: "كاميرات لمن لا يستعجل الصورة",
  intro: "متجر من وحي الخيال للتصوير على الأفلام. لا شيء هنا معروض للبيع فعلًا.",
  products: "المنتجات",
  allProducts: "كل المنتجات",
  categories: { cameras: "كاميرا", lenses: "عدسة", film: "فيلم", gear: "معدّات" },
  photoComing: "الصورة قريبًا",
  emptyShop: "الأرفف فارغة الآن",
  loading: "جارٍ تحميل المتجر…",
  wakingUp: "خادمنا المجاني يستيقظ الآن. قد يستغرق ذلك بضع ثوانٍ.",
  errorTitle: "لا يمكننا الوصول إلى المتجر الآن",
  errorText: "لم يستجب الخادم. حاول مرة أخرى بعد قليل.",
  tryAgain: "حاول مرة أخرى",
  notFoundTitle: "هذه الصفحة ليست في المتجر",
  notFoundText: "قد يكون العنوان خاطئًا، أو أن المنتج لم يعد موجودًا.",
  skipToContent: "انتقل إلى المحتوى",
  footer: "كادر متجر من وحي الخيال، بُني للتدرّب على اكتشاف الأعطال البرمجية وإصلاحها.",
  photoCredit: "صور المنتجات مصنوعة بالذكاء الاصطناعي.",
};

export const dictionaries: Record<Language, typeof en> = { en, ar };
