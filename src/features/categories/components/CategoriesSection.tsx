"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Cable,
  Camera,
  Gamepad2,
  Headphones,
  House,
  LayoutGrid,
  Laptop,
  Package,
  Smartphone,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { getCategories } from "@/features/categories/actions/category.action";
import { useActionQuery } from "@/hooks/useActionQuery";
import { Link } from "@/i18n/routing";

// Category artwork is not populated in the catalog yet, so map the localized
// name to a fitting icon and fall back to a neutral package.
function CategoryGlyph({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  if (/دوربین|فیلم|camera|video/i.test(name)) {
    return <Camera aria-hidden="true" className={className} />;
  }
  if (/گیم|بازی|game/i.test(name)) {
    return <Gamepad2 aria-hidden="true" className={className} />;
  }
  if (/هدفون|میکروفن|صدا|audio|headphone|earbud|microphone/i.test(name)) {
    return <Headphones aria-hidden="true" className={className} />;
  }
  if (/خانگی|اداری|home|office/i.test(name)) {
    return <House aria-hidden="true" className={className} />;
  }
  if (/موبایل|تبلت|mobile|phone|tablet/i.test(name)) {
    return <Smartphone aria-hidden="true" className={className} />;
  }
  if (/کامپیوتر|لپ|computer|laptop/i.test(name)) {
    return <Laptop aria-hidden="true" className={className} />;
  }
  if (/لوازم جانبی|accessor/i.test(name)) {
    return <Cable aria-hidden="true" className={className} />;
  }
  return <Package aria-hidden="true" className={className} />;
}

// Light theme: a tinted blue glass panel with crisp frosted-white cards.
// Dark theme: a deep navy glass panel with low-opacity smoke cards and soft edge light.
const panelStyles =
  "relative isolate overflow-hidden rounded-3xl border border-white bg-[linear-gradient(135deg,rgba(219,234,254,0.96)_0%,rgba(191,219,254,0.92)_42%,rgba(147,197,253,0.94)_100%)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(255,255,255,0.3),0_1px_2px_rgba(23,37,84,0.1),0_14px_28px_-18px_rgba(23,37,84,0.35),0_36px_72px_-36px_rgba(33,97,232,0.42)] ring-1 ring-brand/15 backdrop-blur-2xl sm:p-6 lg:p-8 dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(23,37,84,0.94),rgba(20,21,26,0.95)_48%,rgba(30,58,138,0.8))] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_30px_90px_-40px_rgba(37,99,235,0.32)] dark:ring-white/5";

const cardStyles =
  "group relative flex h-full min-h-44 flex-col overflow-hidden rounded-2xl border border-white bg-[linear-gradient(145deg,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.66)_46%,rgba(239,246,255,0.5)_100%)] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.35),0_1px_2px_rgba(23,37,84,0.08),0_10px_20px_-12px_rgba(23,37,84,0.35),0_22px_38px_-24px_rgba(33,97,232,0.45)] ring-1 ring-brand-deep/15 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white hover:bg-[linear-gradient(145deg,rgba(255,255,255,0.98)_0%,rgba(255,255,255,0.78)_46%,rgba(239,246,255,0.64)_100%)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.4),0_2px_4px_rgba(23,37,84,0.08),0_14px_28px_-14px_rgba(23,37,84,0.38),0_28px_46px_-24px_rgba(33,97,232,0.55)] hover:ring-brand/30 focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:outline-none sm:p-4 dark:border-white/10 dark:bg-[linear-gradient(145deg,rgba(255,255,255,0.085),rgba(255,255,255,0.03))] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_20px_40px_-30px_rgba(0,0,0,0.85)] dark:ring-white/[0.06] dark:hover:border-brand-ink/30 dark:hover:bg-[linear-gradient(145deg,rgba(255,255,255,0.13),rgba(255,255,255,0.055))] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_26px_52px_-26px_rgba(37,99,235,0.4)] dark:hover:ring-brand-ink/20 dark:focus-visible:ring-brand-ink dark:focus-visible:ring-offset-night";

const iconTileStyles =
  "relative flex size-11 shrink-0 items-center justify-center rounded-2xl border border-white bg-[linear-gradient(145deg,rgba(255,255,255,1)_0%,rgba(191,219,254,0.92)_100%)] text-brand shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.4),0_1px_2px_rgba(23,37,84,0.08),0_10px_18px_-10px_rgba(33,97,232,0.5)] ring-1 ring-brand/15 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-brand-hover group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_14px_24px_-14px_rgba(33,97,232,0.55)] group-hover:ring-brand/30 dark:border-white/10 dark:bg-white/[0.07] dark:bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(219,234,254,0.82))] dark:text-brand-ink dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] dark:ring-white/5 dark:group-hover:border-brand-ink/25 dark:group-hover:bg-brand-ink/10 dark:group-hover:text-brand-ink-soft dark:group-hover:ring-brand-ink/20";

const headerIconStyles =
  "grid size-10 place-items-center rounded-2xl border border-white bg-[linear-gradient(145deg,rgba(255,255,255,1)_0%,rgba(191,219,254,0.9)_100%)] text-brand shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.4),0_1px_2px_rgba(23,37,84,0.08),0_8px_18px_-10px_rgba(33,97,232,0.45)] ring-1 ring-brand/15 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.08] dark:bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(219,234,254,0.8))] dark:text-brand-ink dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] dark:ring-white/5";

const skeletonCardStyles =
  "flex min-h-44 flex-col rounded-2xl border border-white bg-white/60 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_20px_-14px_rgba(23,37,84,0.3)] backdrop-blur-xl sm:p-4 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]";

const skeletonBlockStyles = "animate-pulse rounded bg-brand/15 dark:bg-white/10";

export default function CategoriesSection() {
  const t = useTranslations("homeBelow.categories");
  // Reuses the header's cached categories query
  const { data, isLoading } = useActionQuery(["categories"], getCategories);
  const categories = data ?? [];

  if (!isLoading && categories.length === 0) return null;

  return (
    <section
      id="categories"
      aria-labelledby="categories-title"
      className="w-full py-12"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className={panelStyles}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-20 -top-28 size-72 rounded-full bg-brand/25 blur-3xl dark:bg-brand/25"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -start-24 size-80 rounded-full bg-brand-vivid/35 blur-3xl dark:bg-brand-ink/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 start-1/3 h-52 w-56 rotate-12 rounded-full bg-white/55 blur-3xl dark:bg-brand-ink/[0.06]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent dark:via-white/25"
          />

          <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className={headerIconStyles}>
                <LayoutGrid className="size-5" />
              </span>
              <h2
                id="categories-title"
                className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white"
              >
                {t("title")}
              </h2>
            </div>

            <Link
              href="/search"
              className="group inline-flex shrink-0 items-center gap-2 rounded-sm text-sm font-semibold text-brand-strong-hover transition-colors hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-4 focus-visible:outline-none dark:text-brand-ink dark:hover:text-brand-ink-soft dark:focus-visible:ring-brand-ink dark:focus-visible:ring-offset-night"
            >
              {t("viewAll")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </div>

          {isLoading ? (
            <div
              aria-hidden="true"
              className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className={skeletonCardStyles}>
                  <div className={`size-11 rounded-2xl ${skeletonBlockStyles}`} />
                  <div className="mt-auto pt-6">
                    <div className={`h-3.5 w-4/5 rounded ${skeletonBlockStyles}`} />
                    <div className={`mt-2.5 h-3 w-2/5 rounded ${skeletonBlockStyles}`} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ul className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
              {categories.map((category) => (
                <li key={category.id} className="min-w-0">
                  <Link
                    href={`/search?category=${encodeURIComponent(category.name)}`}
                    className={cardStyles}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -end-8 -top-8 size-24 rounded-full bg-brand/20 blur-2xl transition-colors duration-300 group-hover:bg-brand/30 dark:bg-brand-ink/10 dark:group-hover:bg-brand-ink/[0.16]"
                    />
                    <CategoryGlyph
                      name={category.name}
                      className="pointer-events-none absolute -bottom-4 -end-2 size-24 text-brand/[0.12] transition-colors duration-300 group-hover:text-brand/[0.16] dark:text-white/[0.05] dark:group-hover:text-white/[0.08]"
                    />
                    <ArrowUpRight
                      aria-hidden="true"
                      className="pointer-events-none absolute end-3 top-3 size-4 text-brand/60 opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 rtl:-rotate-90 rtl:group-hover:-translate-x-0.5 dark:text-brand-ink/70"
                    />

                    <span aria-hidden="true" className={iconTileStyles}>
                      <CategoryGlyph
                        name={category.name}
                        className="size-5"
                      />
                    </span>

                    <div className="relative mt-auto pt-6">
                      <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-gray-900 dark:text-white">
                        {category.name}
                      </h3>
                      <p className="mt-1.5 text-[11px] font-medium leading-4 text-slate-700 tabular-nums dark:text-white/55">
                        {t("productCount", {
                          count: category.productCount,
                        })}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
