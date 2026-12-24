import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties } from "react";

import { AddToBag } from "@/components/add-to-bag";
import { CameraParts } from "@/components/camera-parts";
import { ExposureTool } from "@/components/exposure-tool";
import { Gallery } from "@/components/gallery";
import { ProductCard } from "@/components/product-card";
import { ProductPhoto } from "@/components/product-photo";
import { SceneViews } from "@/components/scene-views";
import { WakingUp } from "@/components/waking-up";
import { productPages } from "@/content/products";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { formatPrice } from "@/lib/money";
import { EMPTY_SHELF, shots } from "@/lib/photos";
import { scenes } from "@/lib/scenes";
import { getProduct, getProducts } from "@/lib/shop-api";

type Props = PageProps<"/[lang]/products/[slug]">;
type Page = NonNullable<(typeof productPages)[string]>;
type SectionProps = { page: Page; language: Language };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // If the API is down the page itself says so. A missing title must not add a second failure.
  const product = await getProduct(slug, await currentLanguage()).catch(() => null);
  return product ? { title: product.name, description: product.description } : {};
}

function TryIt({ page: { tryIt }, language }: SectionProps) {
  const words = dictionaries[language];
  const title = tryIt.title[language];
  const text = tryIt.text[language];
  return (
    <section className="try" id="try">
      {tryIt.kind === "exposure" ? (
        <ExposureTool
          title={title}
          text={text}
          words={words.exposure}
          scenes={[scenes.dawn, scenes.gold, scenes.noon].map(({ name, photo, light }) => ({
            name: name[language],
            photo,
            light,
          }))}
        />
      ) : (
        <SceneViews
          title={title}
          text={text}
          photo={tryIt.photo}
          alt={tryIt.alt[language]}
          label={words.tryIt}
          views={tryIt.views.map((view) => ({
            ...view,
            name: view.name[language],
            text: view.text[language],
          }))}
        />
      )}
    </section>
  );
}

function Parts({ page: { parts }, language }: SectionProps) {
  if (!parts) return null;
  return (
    <section className="parts split">
      <h2 className="display">
        {parts.title[language].map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h2>
      <CameraParts
        photo={parts.photo}
        alt={parts.alt[language]}
        sizes="(min-width: 900px) 550px, 120vw"
        parts={parts.list.map(({ x, y, name, text }) => ({
          x,
          y,
          name: name[language],
          text: text[language],
        }))}
      />
    </section>
  );
}

function Steps({ page: { steps }, language }: SectionProps) {
  if (!steps) return null;
  return (
    <section className="steps split">
      <Image src={steps.photo} alt={steps.alt[language]} sizes="(min-width: 900px) 550px, 100vw" />
      <div>
        <h2 className="display">{steps.title[language]}</h2>
        <ol>
          {steps.list.map((step) => (
            <li key={step.en}>{step[language]}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Details({ page, language }: SectionProps) {
  const words = dictionaries[language];
  return (
    <section className="section wrap details">
      <div>
        <h2 className="display">{words.details}</h2>
        <dl>
          {page.details.map(({ name, value }) => (
            <div key={name.en}>
              <dt>{name[language]}</dt>
              <dd>{value[language]}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h2 className="display">{words.inTheBox}</h2>
        <ul>
          {page.inTheBox.map((thing) => (
            <li key={thing.en}>{thing[language]}</li>
          ))}
        </ul>
      </div>
      <div className="questions">
        <h2 className="display">{words.questions}</h2>
        {page.questions.map(({ question, answer }) => (
          <details key={question.en}>
            <summary>{question[language]}</summary>
            <p>{answer[language]}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

async function GoesWellWith({ page, language }: SectionProps) {
  const words = dictionaries[language];
  const products = await getProducts(language);
  const companions = page.goesWellWith.flatMap(
    (slug) => products.find((product) => product.slug === slug) ?? [],
  );
  return (
    <section className="section companions">
      <div className="wrap">
        <h2 className="display heading">{words.goesWellWith}</h2>
        <ul className="shelf">
          {companions.map((product, index) => {
            const wide = index === companions.length - 1 && companions.length % 2 === 1;
            return (
              <li key={product.slug} className={wide ? "shelf-wide" : undefined}>
                <ProductCard product={product} language={language} words={words} wide={wide} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

async function ProductDetails({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const language = await currentLanguage();
  const words = dictionaries[language];
  const product = await getProduct(slug, language);
  if (!product) notFound();

  const page = productPages[slug];
  const shot = shots[slug];
  const { paper, ink } = shot?.page ?? shot ?? EMPTY_SHELF;

  return (
    <article style={{ "--paper": paper, "--ink": ink } as CSSProperties}>
      <section className="product">
        <div className="product-photos">
          {shot ? (
            <Gallery
              label={words.photos}
              photos={[
                { photo: shot.photo, alt: product.name },
                ...(page?.morePhotos ?? []).map((one) => ({ ...one, alt: one.alt[language] })),
              ]}
            />
          ) : (
            <div className="gallery">
              <ProductPhoto slug={slug} alt="" sizes="100vw" missing={words.photoComing} />
            </div>
          )}
        </div>
        <div className="product-info">
          <h1 className="display">{product.name}</h1>
          <p className="product-price">{formatPrice(product.priceCents, language)}</p>
          <p>{product.description}</p>
          {product.soldOut ? (
            <p className="sold-out">{words.bag.soldOut}</p>
          ) : (
            <AddToBag
              slugs={[slug]}
              language={language}
              words={words.bag}
              label={words.bag.add}
              className="button-sun"
            />
          )}
          {page && (
            <>
              <ul>
                {page.facts.map((fact) => (
                  <li key={fact.en}>{fact[language]}</li>
                ))}
              </ul>
              <a href="#try" className="button button-line">
                {words.tryIt}
              </a>
            </>
          )}
        </div>
      </section>
      {page && (
        <>
          <TryIt page={page} language={language} />
          <Parts page={page} language={language} />
          <Steps page={page} language={language} />
          <Details page={page} language={language} />
          <Suspense>
            <GoesWellWith page={page} language={language} />
          </Suspense>
        </>
      )}
    </article>
  );
}

export default async function ProductPage({ params }: Props) {
  const language = await currentLanguage();
  return (
    <Suspense fallback={<WakingUp language={language} />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}
