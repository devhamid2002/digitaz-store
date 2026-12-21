"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { getProducts } from "@/features/products/actions/product.action";
import { useActionQuery } from "@/hooks/useActionQuery";
import { Link } from "@/i18n/routing";
import ProductCarousel from "./ProductCarousel";

export default function BestSellersSection() {
  const t = useTranslations("homeBelow.carousels");
  const { data, isLoading } = useActionQuery(
    ["products", "best-selling"],
    () => getProducts({ sort: "best-selling", limit: 10 })
  );
  const products = data?.products ?? [];

  if (!isLoading && products.length === 0) return null;

  return (
    <section
      id="best-sellers"
      aria-labelledby="best-sellers-title"
      className="w-full py-12"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(135deg,rgba(219,234,254,0.96)_0%,rgba(191,219,254,0.92)_42%,rgba(147,197,253,0.94)_100%)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(255,255,255,0.3),0_1px_2px_rgba(23,37,84,0.1),0_14px_28px_-18px_rgba(23,37,84,0.35),0_36px_72px_-36px_rgba(33,97,232,0.42)] ring-1 ring-brand/15 sm:p-6 lg:p-8 dark:bg-night dark:bg-none dark:shadow-none dark:ring-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-brand/30 blur-3xl dark:bg-brand/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -start-20 size-72 rounded-full bg-brand-vivid/35 blur-3xl dark:hidden"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 start-1/3 h-48 w-56 rotate-12 rounded-full bg-white/55 blur-3xl dark:hidden"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent dark:hidden"
          />

          <div className="relative mb-5 flex items-center justify-between gap-4">
            <h2
              id="best-sellers-title"
              className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white"
            >
              {t("bestSellers.title")}
            </h2>
            <Link
              href="/search?sort=best-selling"
              className="group inline-flex shrink-0 items-center gap-2 rounded-sm text-sm font-semibold text-brand-strong-hover transition-colors hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-4 focus-visible:outline-none dark:text-brand-ink dark:hover:text-brand-ink-soft dark:focus-visible:ring-brand-ink/70 dark:focus-visible:ring-offset-night"
            >
              {t("bestSellers.cta")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </div>

          <ProductCarousel
            products={products}
            isLoading={isLoading}
            variant="night"
          />
        </div>
      </div>
    </section>
  );
}
