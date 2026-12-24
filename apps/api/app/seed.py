"""Adds the invented products. Safe to run again: words are refreshed, prices are left alone."""

from typing import TypedDict

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.db import get_engine
from app.shop.models import Coupon, Product


class SeedProduct(TypedDict):
    slug: str
    category: str
    name_en: str
    name_ar: str
    description_en: str
    description_ar: str
    price_cents: int
    sold_out: bool


# \u2066 and \u2069 keep a size like 4×5 in left-to-right order inside Arabic text.
# Without them the browser shows 5×4.
PRODUCTS: list[SeedProduct] = [
    {
        "slug": "halcyon-35",
        "category": "cameras",
        "name_en": "Halcyon 35",
        "name_ar": "هالسيون 35",
        "description_en": "A small 35mm film camera with a fixed 40mm lens. Every setting is "
        "done by hand, so you always know why a photo worked.",
        "description_ar": "كاميرا أفلام صغيرة 35 مللي بعدسة ثابتة 40 مللي. كل حاجة فيها "
        "بتظبطها بإيدك، فدايمًا عارف الصورة طلعت حلوة ليه.",
        "price_cents": 28900,
        "sold_out": False,
    },
    {
        "slug": "meridian-slr",
        "category": "cameras",
        "name_en": "Meridian SLR",
        "name_ar": "ميريديان إس إل آر",
        "description_en": "You see the photo through the lens itself before you take it. Fits "
        "every Meridian lens.",
        "description_ar": "بتشوف الصورة من العدسة نفسها قبل ما تصوّرها. بتركب عليها كل "
        "عدسات ميريديان.",
        "price_cents": 41900,
        "sold_out": False,
    },
    {
        "slug": "noon-200",
        "category": "film",
        "name_en": "Noon 200",
        "name_ar": "نون 200",
        "description_en": "Warm colour film for bright days. One roll takes 36 photos.",
        "description_ar": "فيلم ألوان دافية لأيام الشمس. الفيلم الواحد فيه 36 صورة.",
        "price_cents": 1400,
        "sold_out": False,
    },
    {
        "slug": "cedar-45",
        "category": "cameras",
        "name_en": "Cedar 4×5",
        "name_ar": "سيدار \u20664×5\u2069",
        "description_en": "A folding wooden camera that takes one large sheet of film at a time. "
        "Slow on purpose, and very sharp.",
        "description_ar": "كاميرا خشب بتتطبق، وبتصوّر على لوح فيلم كبير واحد كل مرة. "
        "بطيئة، وده أحلى ما فيها، وصورها واضحة قوي.",
        "price_cents": 112000,
        "sold_out": False,
    },
    {
        "slug": "meridian-50",
        "category": "lenses",
        "name_en": "Meridian 50mm",
        "name_ar": "ميريديان 50 مللي",
        "description_en": "The lens to start with. It sees about what your eye sees and works "
        "well in low light.",
        "description_ar": "العدسة اللي تبدأ بيها. بتشوف تقريبًا زي عينك، وكويسة في النور القليل.",
        "price_cents": 16500,
        "sold_out": False,
    },
    {
        "slug": "boxwood-66",
        "category": "cameras",
        "name_en": "Boxwood 6×6",
        "name_ar": "بوكسوود \u20666×6\u2069",
        "description_en": "Look down into the viewfinder and frame in a square. Takes 12 photos "
        "on a roll of 120 film.",
        "description_ar": "بص فيها من فوق وظبّط الكادر في مربع. بتاخد 12 صورة على فيلم 120.",
        "price_cents": 78500,
        "sold_out": True,
    },
    {
        "slug": "lumen-meter",
        "category": "gear",
        "name_en": "Lumen meter",
        "name_ar": "مقياس لومن",
        "description_en": "Hold it where your subject stands and read the needle. It needs no "
        "battery.",
        "description_ar": "حطه مكان اللي بتصوّره واقرا المؤشر. مش محتاج بطارية.",
        "price_cents": 9500,
        "sold_out": False,
    },
    {
        "slug": "postcard-instant",
        "category": "cameras",
        "name_en": "Postcard instant",
        "name_ar": "بوستكارد الفورية",
        "description_en": "Press once and hold the printed photo a few minutes later. The flash "
        "is built in.",
        "description_ar": "دوس مرة واحدة، وبعد كام دقيقة الصورة المطبوعة في إيدك. الفلاش جواها.",
        "price_cents": 14900,
        "sold_out": False,
    },
    {
        "slug": "meridian-135",
        "category": "lenses",
        "name_en": "Meridian 135mm",
        "name_ar": "ميريديان 135 مللي",
        "description_en": "Brings distant things closer and softens what is behind them. Good "
        "for portraits from across the room.",
        "description_ar": "بتقرّب البعيد وبتنعّم اللي وراه. حلوة للبورتريه من آخر الأوضة.",
        "price_cents": 23500,
        "sold_out": False,
    },
    {
        "slug": "canvas-carry",
        "category": "gear",
        "name_en": "Canvas Carry bag",
        "name_ar": "شنطة كانفاس كاري",
        "description_en": "Waxed canvas that keeps light rain out. Room for one camera, two "
        "lenses and a few rolls of film.",
        "description_ar": "قماش مشمّع بيستحمل المطر الخفيف. تشيل كاميرا وعدستين وكام فيلم.",
        "price_cents": 11900,
        "sold_out": False,
    },
    {
        "slug": "midnight-800",
        "category": "film",
        "name_en": "Midnight 800",
        "name_ar": "ميدنايت 800",
        "description_en": "Black and white film for streets after dark, with visible grain. One "
        "roll takes 36 photos.",
        "description_ar": "فيلم أبيض وأسود للشوارع بالليل، بحبيبات باينة. الفيلم الواحد "
        "فيه 36 صورة.",
        "price_cents": 1600,
        "sold_out": False,
    },
    {
        "slug": "stilt-tripod",
        "category": "gear",
        "name_en": "Stilt tripod",
        "name_ar": "ترايبود ستيلت",
        "description_en": "Folds to the length of your forearm and stands up to your chest. The "
        "ball head turns in every direction.",
        "description_ar": "بيتطبق لحد ما يبقى قد دراعك، وبيتفتح لحد صدرك. راسه بتلف في كل اتجاه.",
        "price_cents": 13900,
        "sold_out": False,
    },
]

# Free for everyone to use: the bag page tells visitors about it.
COUPON = {"code": "KADR10", "percent_off": 10}


def seed(session: Session) -> None:
    rows = [{**product, "position": index} for index, product in enumerate(PRODUCTS, start=1)]
    statement = insert(Product).values(rows)
    refreshed = {
        name: statement.excluded[name]
        for name in rows[0]
        if name not in ("slug", "price_cents")  # a price changed in the database stays changed
    }
    session.execute(statement.on_conflict_do_update(index_elements=["slug"], set_=refreshed))
    session.execute(insert(Coupon).values(COUPON).on_conflict_do_nothing())
    session.commit()


if __name__ == "__main__":
    with Session(get_engine()) as session:
        seed(session)
