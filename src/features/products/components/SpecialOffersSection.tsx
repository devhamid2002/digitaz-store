"use client";

import { useMemo } from "react";
import { ArrowRight, Package, Rocket } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import SectionHeader from "@/components/SectionHeader";
import { getProducts } from "@/features/products/actions/product.action";
import { useActionQuery } from "@/hooks/useActionQuery";
import { Link } from "@/i18n/routing";
import ProductCarousel from "./ProductCarousel";

const MAX_OFFERS = 10;

export default function SpecialOffersSection() {
  const t = useTranslations("homeBelow.carousels");
  const format = useFormatter();
  // Shares the showcase's React Query cache, so no additional request is made
  const { data, isLoading } = useActionQuery(["products"], getProducts);

  const products = useMemo(() => {
    const all = data?.products ?? [];
    // Discounted items lead the carousel, followed by the rest of the picks
    return [...all]
      .sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0))
      .slice(0, MAX_OFFERS);
  }, [data]);

  const maxDiscount = products.reduce(
    (max, product) => Math.max(max, product.discount ?? 0),
    0
  );

  if (!isLoading && products.length === 0) return null;

  return (
    <section
      id="special-offers"
      aria-labelledby="special-offers-title"
      className="w-full py-12"
    >
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader
          id="special-offers-title"
          title={t("offers.title")}
        />

        <div className="relative isolate overflow-hidden rounded-3xl bg-brand p-4 ring-1 ring-black/5 sm:p-6 lg:p-8 dark:bg-brand-deep dark:ring-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-20 -top-24 size-72 rounded-full bg-brand-ink/25 blur-3xl dark:bg-brand/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -start-16 size-64 rounded-full bg-brand-vivid/40 blur-3xl dark:bg-brand-ink/10"
          />

          <div className="relative grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div className="relative flex flex-col items-center justify-between gap-4 overflow-hidden rounded-2xl bg-white/10 p-5 text-center ring-1 ring-white/15 dark:bg-white/5 dark:ring-white/10">
              <div
                aria-hidden="true"
                className="relative flex size-32 items-center justify-center sm:size-36"
              >
                <span className="absolute inset-0 rounded-full bg-white/15 blur-2xl dark:bg-brand/25" />
                <Rocket
                  className="relative size-24 -rotate-12 text-white drop-shadow-[0_16px_20px_rgba(23,37,84,0.45)] sm:size-28"
                  strokeWidth={1.5}
                />
                <span className="absolute -end-1 top-0 grid size-8 place-items-center rounded-xl bg-white text-brand shadow-lg">
                  <Package className="size-4" />
                </span>
                <span className="absolute start-0 bottom-3 grid size-7 place-items-center rounded-lg bg-white/90 text-brand shadow-lg">
                  <Package className="size-3.5" />
                </span>
              </div>

              <div className="flex flex-col items-center">
                <p className="text-2xl font-extrabold leading-tight text-white lg:text-[1.6rem]">
                  {maxDiscount > 0
                    ? t("offers.upTo", {
                        discount: format.number(maxDiscount),
                      })
                    : t("offers.fallback")}
                </p>
                <Link
                  href="/search?onSale=1"
                  className="group mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-brand transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand focus-visible:outline-none dark:focus-visible:ring-offset-brand-deep"
                >
                  {t("offers.cta")}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  />
                </Link>
              </div>
            </div>

            <div className="min-w-0">
              <ProductCarousel
                products={products}
                isLoading={isLoading}
                variant="brand"
                badgeFallback={t("offerBadge")}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
