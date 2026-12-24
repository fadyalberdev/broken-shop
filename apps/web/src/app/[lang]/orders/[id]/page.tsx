import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PayForm } from "@/components/pay-form";
import { Amounts, PurchaseLine } from "@/components/purchase";
import { WakingUp } from "@/components/waking-up";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import { formatPrice } from "@/lib/money";
import { getBag, getOrder } from "@/lib/shop-api";

type Props = PageProps<"/[lang]/orders/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await currentLanguage()].order.title };
}

/** One address before and after paying, so going back or reloading never shows an old state. */
async function OrderDetails({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const language = await currentLanguage();
  const words = dictionaries[language];
  const [order, bag] = await Promise.all([getOrder(id, language), getBag(language)]);
  const brokenArabic = language === "ar" && !!bag?.bugs.includes("broken_arabic");

  if (!order) {
    return (
      <div className="wrap notice">
        <h1 className="display heading">{words.order.goneTitle}</h1>
        <p className="lead">{words.order.goneText}</p>
        <Link href={`/${language}/bag`} className="button button-ink">
          {words.bag.see}
        </Link>
      </div>
    );
  }

  return (
    <div className={`bag-page ${brokenArabic ? "broken-arabic" : ""}`}>
      <div className="wrap shop-title">
        {!order.paid && (
          <Link href={`/${language}/bag`} className="back-link">
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path d="M18 10H3M9 4l-6 6 6 6" />
            </svg>
            {words.order.back}
          </Link>
        )}
        <h1 tabIndex={-1} className="display outline-none">
          {order.paid ? words.order.paidTitle : words.order.title}
        </h1>
        {order.paid && (
          <>
            <p className="order-number">
              {words.order.number.replace("{number}", String(order.id))}
            </p>
            <p className="lead">{words.order.paidText}</p>
          </>
        )}
      </div>
      <div className="wrap bag-grid">
        <ul className="bag-lines">
          {order.lines.map((line) => (
            <li key={line.product.slug}>
              <PurchaseLine line={line} language={language} showQuantity />
            </li>
          ))}
        </ul>
        <section className="bag-total" aria-label={words.bag.total}>
          <Amounts purchase={order} language={language} brokenArabic={brokenArabic} />
          {order.paid && (
            <p className="charged">
              {words.order.charged}
              <b>{formatPrice(order.chargedCents, language)}</b>
            </p>
          )}
          {order.paid ? (
            <Link href={`/${language}/shop`} className="button button-ink order-next">
              {words.order.backToShop}
            </Link>
          ) : (
            <PayForm
              order={order.id}
              attempt={order.nextAttempt}
              refused={order.refused}
              doubleCharge={!!bag?.bugs.includes("double_charge")}
              payLabel={words.order.pay.replace(
                "{amount}",
                formatPrice(order.totalCents, language),
              )}
              words={words}
            />
          )}
        </section>
      </div>
    </div>
  );
}

export default async function OrderPage({ params }: Props) {
  const language = await currentLanguage();
  return (
    <Suspense fallback={<WakingUp language={language} />}>
      <OrderDetails params={params} />
    </Suspense>
  );
}
