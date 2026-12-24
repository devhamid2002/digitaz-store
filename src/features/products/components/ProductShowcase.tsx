"use client";

import { ArrowRight, PackageOpen, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import SectionHeader from "@/components/SectionHeader";
import { getProducts } from "@/features/products/actions/product.action";
import { useActionQuery } from "@/hooks/useActionQuery";
import { Link } from "@/i18n/routing";
import FeaturedProductCard from "./FeaturedProductCard";
import ProductCard from "./ProductCard";
import ProductGridSkeleton from "./ProductGridSkeleton";

export default function ProductShowcase() {
  const t = useTranslations("homeBelow.showcase");
  // Subscribe to the shared catalog; loading shows skeletons, failures an error
  const { data, isLoading, isError } = useActionQuery(
    ["products"],
    getProducts
  );
  const products = data?.products ?? [];

  // Featured card anchors the desktop grid center; regular items fill around it
  const featured = products.find((product) => product.isFeatured);
  // Desktop shows eight regulars around the feature; smaller screens stack linearly
  const regular = products.filter((product) => !product.isFeatured);

  return (
    <section
      id="products"
      aria-labelledby="showcase-title"
      className="w-full py-12"
    >
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeader
          id="showcase-title"
          title={t("title")}
          action={{ href: "/search", label: t("viewAll") }}
        />

        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center"
          >
            <TriangleAlert
              aria-hidden="true"
              className="size-10 text-destructive"
            />
            <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
              {t("error")}
            </h3>
            <p className="mt-1 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
              {t("errorHint")}
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-300 px-6 py-16 text-center dark:border-white/10">
            <PackageOpen
              aria-hidden="true"
              className="size-10 text-gray-400 dark:text-gray-500"
            />
            <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
              {t("empty")}
            </h3>
            <p className="mt-1 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
              {t("emptyHint")}
            </p>
            <Link
              href="/search"
              className="mt-6 inline-flex h-10 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:outline-none dark:ring-offset-neutral-950"
            >
              {t("emptyCta")}
            </Link>
          </div>
        ) : featured ? (
          <>
            <div className="hidden auto-rows-fr grid-cols-5 gap-4 lg:grid">
              {regular.slice(0, 8).map((product, index) => (
                <div
                  key={product.id}
                  style={{
                    gridColumnStart:
                      index % 4 < 2 ? 1 + (index % 4) : 4 + (index % 4 - 2),
                    gridRowStart: Math.floor(index / 4) + 1,
                  }}
                >
                  <ProductCard product={product} />
                </div>
              ))}

              <div className="col-start-3 row-span-2 row-start-1">
                <FeaturedProductCard product={featured} />
              </div>
            </div>

            <div className="hidden grid-cols-2 gap-4 md:grid lg:hidden">
              <div className="col-span-2">
                <FeaturedProductCard product={featured} />
              </div>

              {regular.slice(0, 6).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:hidden">
              <FeaturedProductCard product={featured} />

              {regular.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="hidden grid-cols-5 gap-4 lg:grid">
              {regular.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
              {regular.slice(0, 6).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}

        {!isLoading && !isError && products.length > 0 && (
          <div className="mt-8 flex justify-center lg:hidden">
            <Link
              href="/search"
              className="group inline-flex h-10 items-center gap-2 rounded-xl border border-gray-200 px-5 text-sm font-semibold text-gray-700 transition-colors hover:border-brand/30 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-neutral-800 dark:text-gray-200 dark:hover:border-brand-ink/30 dark:hover:text-brand-ink dark:focus-visible:ring-offset-neutral-950"
            >
              {t("viewAll")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
