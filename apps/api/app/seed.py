"""Adds the invented products. Safe to run again: words are refreshed, prices are left alone."""

from typing import TypedDict

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.db import get_engine
from app.shop.models import Product


class SeedProduct(TypedDict):
    slug: str
    category: str
    name_en: str
    name_ar: str
    description_en: str
    description_ar: str
    price_cents: int


# \u2066 and \u2069 keep a size like 4×5 in left-to-right order inside Arabic text.
# Without them the browser shows 5×4.
PRODUCTS: list[SeedProduct] = [
    {
        "slug": "halcyon-35",
        "category": "cameras",
        "name_en": "Halcyon 35 film camera",
        "name_ar": "كاميرا أفلام هالسيون 35",
        "description_en": "A small 35mm film camera with a fixed 40mm lens. Every setting is "
        "done by hand, so you always know why a photo worked.",
        "description_ar": "كاميرا أفلام صغيرة مقاس 35 مم بعدسة ثابتة 40 مم. تضبط كل شيء فيها "
        "بيدك، فتعرف دائمًا لماذا نجحت الصورة.",
        "price_cents": 28900,
    },
    {
        "slug": "meridian-slr",
        "category": "cameras",
        "name_en": "Meridian SLR camera",
        "name_ar": "كاميرا ميريديان العاكسة",
        "description_en": "You see the photo through the lens itself before you take it. Fits "
        "every Meridian lens.",
        "description_ar": "ترى الصورة من خلال العدسة نفسها قبل أن تلتقطها. تناسب كل عدسات "
        "ميريديان.",
        "price_cents": 41900,
    },
    {
        "slug": "noon-200",
        "category": "film",
        "name_en": "Noon 200 colour film",
        "name_ar": "فيلم ملوّن نون 200",
        "description_en": "Warm colour film for bright days. One roll takes 36 photos.",
        "description_ar": "فيلم بألوان دافئة للأيام المشمسة. يكفي الفيلم الواحد 36 صورة.",
        "price_cents": 1400,
    },
    {
        "slug": "cedar-45",
        "category": "cameras",
        "name_en": "Cedar 4×5 field camera",
        "name_ar": "كاميرا سيدار الخشبية \u20664×5\u2069",
        "description_en": "A folding wooden camera that takes one large sheet of film at a time. "
        "Slow on purpose, and very sharp.",
        "description_ar": "كاميرا خشبية قابلة للطي تلتقط على لوح فيلم كبير واحد في كل مرة. "
        "بطيئة عن قصد، وصورها شديدة الوضوح.",
        "price_cents": 112000,
    },
    {
        "slug": "meridian-50",
        "category": "lenses",
        "name_en": "Meridian 50mm f/1.8 lens",
        "name_ar": "عدسة ميريديان 50 مم f/1.8",
        "description_en": "The lens to start with. It sees about what your eye sees and works "
        "well in low light.",
        "description_ar": "العدسة الأنسب للبداية. ترى تقريبًا ما تراه عينك، وتعمل جيدًا في "
        "الإضاءة الخافتة.",
        "price_cents": 16500,
    },
    {
        "slug": "boxwood-66",
        "category": "cameras",
        "name_en": "Boxwood 6×6 camera",
        "name_ar": "كاميرا بوكسوود \u20666×6\u2069",
        "description_en": "Look down into the viewfinder and frame in a square. Takes 12 photos "
        "on a roll of 120 film.",
        "description_ar": "انظر من الأعلى داخل محدد المنظر وكوّن صورتك في إطار مربع. تلتقط 12 "
        "صورة على فيلم مقاس 120.",
        "price_cents": 78500,
    },
    {
        "slug": "lumen-meter",
        "category": "gear",
        "name_en": "Lumen light meter",
        "name_ar": "مقياس الإضاءة لومن",
        "description_en": "Hold it where your subject stands and read the needle. It needs no "
        "battery.",
        "description_ar": "ضعه في مكان الشيء الذي تصوّره واقرأ المؤشر. لا يحتاج إلى بطارية.",
        "price_cents": 9500,
    },
    {
        "slug": "postcard-instant",
        "category": "cameras",
        "name_en": "Postcard instant camera",
        "name_ar": "كاميرا بوستكارد الفورية",
        "description_en": "Press once and hold the printed photo a few minutes later. The flash "
        "is built in.",
        "description_ar": "اضغط مرة واحدة وأمسك الصورة المطبوعة بعد دقائق. الفلاش مدمج فيها.",
        "price_cents": 14900,
    },
    {
        "slug": "meridian-135",
        "category": "lenses",
        "name_en": "Meridian 135mm f/2.8 lens",
        "name_ar": "عدسة ميريديان 135 مم f/2.8",
        "description_en": "Brings distant things closer and softens what is behind them. Good "
        "for portraits from across the room.",
        "description_ar": "تقرّب البعيد وتجعل الخلفية ناعمة. مناسبة لتصوير الوجوه من الطرف "
        "الآخر للغرفة.",
        "price_cents": 23500,
    },
    {
        "slug": "canvas-carry",
        "category": "gear",
        "name_en": "Canvas Carry camera bag",
        "name_ar": "حقيبة كاميرا من القماش",
        "description_en": "Waxed canvas that keeps light rain out. Room for one camera, two "
        "lenses and a few rolls of film.",
        "description_ar": "قماش مشمّع يحمي من المطر الخفيف. تتسع لكاميرا واحدة وعدستين وبضعة أفلام.",
        "price_cents": 11900,
    },
    {
        "slug": "midnight-800",
        "category": "film",
        "name_en": "Midnight 800 black and white film",
        "name_ar": "فيلم أبيض وأسود ميدنايت 800",
        "description_en": "Made for streets after dark, with visible grain. One roll takes 36 "
        "photos.",
        "description_ar": "مصنوع لتصوير الشوارع ليلًا، بحبيبات ظاهرة. يكفي الفيلم الواحد 36 صورة.",
        "price_cents": 1600,
    },
    {
        "slug": "stilt-tripod",
        "category": "gear",
        "name_en": "Stilt travel tripod",
        "name_ar": "حامل ستيلت ثلاثي للسفر",
        "description_en": "Folds to the length of your forearm and stands up to your chest. The "
        "ball head turns in every direction.",
        "description_ar": "يُطوى حتى يصبح بطول ساعدك، ويرتفع حتى صدرك. رأسه الكروي يدور في كل "
        "اتجاه.",
        "price_cents": 13900,
    },
]


def seed(session: Session) -> None:
    rows = [{**product, "position": index} for index, product in enumerate(PRODUCTS, start=1)]
    statement = insert(Product).values(rows)
    refreshed = {
        name: statement.excluded[name]
        for name in rows[0]
        if name not in ("slug", "price_cents")  # a price changed in the database stays changed
    }
    session.execute(statement.on_conflict_do_update(index_elements=["slug"], set_=refreshed))
    session.commit()


if __name__ == "__main__":
    with Session(get_engine()) as session:
        seed(session)
