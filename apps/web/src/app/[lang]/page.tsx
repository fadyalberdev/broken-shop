import Image, { getImageProps } from "next/image";
import Link from "next/link";

import { CameraParts } from "@/components/camera-parts";
import { LightPicker } from "@/components/light-picker";
import { ProductLabel, TotalPrice } from "@/components/product-label";
import { cedarTitle, film, hero, kit, light, lights, shelves } from "@/content/home";
import { cedarParts } from "@/content/products";
import type { Category } from "@/lib/categories";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { shots } from "@/lib/photos";
import { scenes } from "@/lib/scenes";
import heroTall from "@/photos/scenes/hero-tall.jpg";
import heroWide from "@/photos/scenes/hero-wide.jpg";

type Props = { language: Language };

/** A tall photo for phones and a wide one for computers. The browser loads only one. */
function Hero({ language }: Props) {
  const common = { alt: hero.photo[language], sizes: "100vw" };
  const wide = getImageProps({ ...common, src: heroWide }).props;
  const tall = getImageProps({ ...common, src: heroTall, preload: false, loading: "eager" }).props;
  return (
    <section className="hero">
      <div className="hero-photo">
        <picture>
          <source media="(min-width: 900px)" srcSet={wide.srcSet} sizes="100vw" />
          <img {...tall} alt={common.alt} fetchPriority="high" />
        </picture>
        <Link href={`/${language}/products/halcyon-35`} className="hero-camera corners">
          <span>
            <ProductLabel slug="halcyon-35" />
          </span>
        </Link>
      </div>
      <h1 className="display">{hero.title[language]}</h1>
      <div className="hero-actions">
        <Link href={`/${language}/shop`} className="button button-sun">
          {hero.shop[language]}
        </Link>
        <a href="#light" className="button button-line">
          {dictionaries[language].findYourLight}
        </a>
      </div>
    </section>
  );
}

function FindYourLight({ language }: Props) {
  return (
    <LightPicker
      title={light.title[language]}
      intro={light.intro[language]}
      timeOfDay={light.timeOfDay[language]}
      first={lights.findIndex(({ scene }) => scene === "gold")}
      lights={lights.map((one) => ({
        name: scenes[one.scene].name[language],
        photo: scenes[one.scene].photo,
        background: one.background,
        ink: one.ink,
        sun: one.sun,
        title: one.title[language],
        text: one.text[language],
        startWith: (
          <>
            {light.startWith[language]} <bdi dir="ltr">{one.aperture}</bdi> {light.and[language]}{" "}
            <bdi dir="ltr">{one.shutter}</bdi>
          </>
        ),
        product: (
          <Link href={`/${language}/products/${one.slug}`} className="mini-card">
            <Image src={shots[one.slug]!.photo} alt="" sizes="260px" />
            <span>
              <ProductLabel slug={one.slug} separator=" " />
            </span>
          </Link>
        ),
      }))}
    />
  );
}

const SHELF_PHOTOS: Record<Category, { slug: string; paper: string; ink: string }> = {
  cameras: { slug: "halcyon-35", paper: "#d75847", ink: "#0a1433" },
  lenses: { slug: "meridian-50", paper: "#cc8567", ink: "#0a1433" },
  film: { slug: "noon-200", paper: "#f3c240", ink: "#0a1433" },
  gear: { slug: "canvas-carry", paper: "#5f7078", ink: "#ffffff" },
};

function Shelves({ language }: Props) {
  const words = dictionaries[language];
  return (
    <section className="section wrap">
      <h2 className="display heading">{shelves.title[language]}</h2>
      <div className="shelves">
        {(["cameras", "lenses", "film", "gear"] as const).map((category) => {
          const { slug, paper, ink } = SHELF_PHOTOS[category];
          return (
            <Link
              key={category}
              href={`/${language}/shop?category=${category}`}
              className={`shelf-link shelf-link-${category}`}
              style={{ background: paper, color: ink }}
            >
              <Image src={shots[slug]!.photo} alt="" fill sizes="(min-width: 900px) 800px, 130vw" />
              <span>
                <b className="display">{words.categories[category]}</b>
                <small>{shelves[category][language]}</small>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function Cedar({ language }: Props) {
  return (
    <section className="cedar">
      <h2 className="display">
        {cedarTitle[language].map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h2>
      <CameraParts
        photo={shots["cedar-45"]!.photo}
        alt=""
        sizes="(min-width: 900px) 1200px, 140vw"
        parts={cedarParts.map(({ x, y, name, text }) => ({
          x,
          y,
          name: name[language],
          text: text[language],
        }))}
      />
      <Link href={`/${language}/products/cedar-45`} className="button button-ink">
        <span>
          <ProductLabel slug="cedar-45" />
        </span>
      </Link>
    </section>
  );
}

function FirstRollKit({ language }: Props) {
  return (
    <section className="section kit" id="kit">
      <div className="wrap">
        <h2 className="display heading">{kit.title[language]}</h2>
        <ul>
          {kit.items.map(({ slug, text }) => (
            <li key={slug}>
              <Link href={`/${language}/products/${slug}`}>
                <Image src={shots[slug]!.photo} alt="" sizes="(min-width: 900px) 400px, 260px" />
                <span>
                  <b>
                    <ProductLabel slug={slug} />
                  </b>
                  {text[language]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="display kit-total">
          <TotalPrice slugs={kit.items.map(({ slug }) => slug)} />
        </p>
      </div>
    </section>
  );
}

function FilmStrip({ language }: Props) {
  return (
    <section className="section film">
      <div className="wrap">
        <h2 className="display heading">{film.title[language]}</h2>
        <p className="lead">{film.intro[language]}</p>
      </div>
      <div className="strip" tabIndex={0} role="group" aria-label={film.title[language]}>
        {film.frames.map(({ photo, film: roll, alt }, index) => (
          <figure key={alt.en}>
            <Image src={photo} alt={alt[language]} sizes="340px" />
            <figcaption>
              {index + 1}. {roll[language]}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const language = await currentLanguage();
  return (
    <>
      <Hero language={language} />
      <FindYourLight language={language} />
      <Shelves language={language} />
      <Cedar language={language} />
      <FirstRollKit language={language} />
      <FilmStrip language={language} />
    </>
  );
}
