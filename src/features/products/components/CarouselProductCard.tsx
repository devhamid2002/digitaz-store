"use client";

import Image from "next/image";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Truck } from "lucide-react";

import { Link } from "@/i18n/routing";
import { formatPrice, type Locale } from "@/utils/format";
import type { Product } from "../types/product";

export type CarouselVariant = "brand" | "night";

interface CarouselProductCardProps {
  product: Product;
  variant: CarouselVariant;
  // Optional ribbon for curated picks that are not individually discounted
  badgeFallback?: string;
}

// Matches the free-shipping threshold advertised in the FeaturesBar copy
const FREE_SHIPPING_THRESHOLD = 500_000;

const cardStyles: Record<CarouselVariant, string> = {
  brand:
    "bg-white text-gray-900 shadow-[0_14px_30px_-20px_rgba(23,37,84,0.45)] hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-18px_rgba(23,37,84,0.5)] focus-visible:ring-white focus-visible:ring-offset-brand dark:bg-night-surface dark:text-white dark:shadow-none dark:ring-1 dark:ring-white/10 dark:hover:ring-brand-ink/30 dark:focus-visible:ring-brand-ink dark:focus-visible:ring-offset-brand-deep",
  night:
    "bg-white text-gray-900 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_1px_2px_rgba(23,37,84,0.08),0_10px_20px_-12px_rgba(23,37,84,0.35),0_22px_38px_-24px_rgba(33,97,232,0.45)] ring-1 ring-brand-deep/10 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_4px_rgba(23,37,84,0.08),0_14px_28px_-14px_rgba(23,37,84,0.38),0_28px_46px_-24px_rgba(33,97,232,0.55)] hover:ring-brand/30 focus-visible:ring-brand/60 focus-visible:ring-offset-white dark:bg-night-surface dark:text-white dark:shadow-none dark:ring-1 dark:ring-white/5 dark:hover:shadow-none dark:hover:ring-brand-ink/30 dark:focus-visible:ring-brand-ink dark:focus-visible:ring-offset-night",
};

const contentStyles: Record<
  CarouselVariant,
  {
    image: string;
    category: string;
    title: string;
    originalPrice: string;
    discountChip: string;
    price: string;
    freeShipping: string;
  }
> = {
  brand: {
    image: "bg-gray-100 dark:bg-white/5",
    category: "text-gray-500 dark:text-gray-400",
    title: "text-gray-900 dark:text-white",
    originalPrice: "text-gray-400 dark:text-gray-500",
    discountChip: "bg-brand-soft text-brand dark:bg-brand/20 dark:text-brand-ink",
    price: "text-gray-900 dark:text-white",
    freeShipping: "text-emerald-700 dark:text-emerald-400",
  },
  night: {
    image: "bg-gray-100 dark:bg-white/5",
    category: "text-gray-500 dark:text-gray-400",
    title: "text-gray-900 dark:text-white",
    originalPrice: "text-gray-500",
    discountChip: "bg-brand-soft text-brand dark:bg-brand/20 dark:text-brand-ink",
    price: "text-gray-900 dark:text-white",
    freeShipping: "text-emerald-700 dark:text-emerald-400",
  },
};

export default function CarouselProductCard({
  product,
  variant,
  badgeFallback,
}: CarouselProductCardProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("homeBelow.carousels");
  const format = useFormatter();

  const styles = contentStyles[variant];
  const hasDiscount = Boolean(product.discount && product.discount > 0);
  const badge = hasDiscount ? t("discountBadge") : badgeFallback;
  const hasFreeShipping = product.price > FREE_SHIPPING_THRESHOLD;

  return (
    <Link
      href={`/product/${product.slug}`}
      className={`group flex h-full w-[196px] shrink-0 flex-col rounded-2xl p-3 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none sm:w-[224px] ${cardStyles[variant]}`}
    >
      <div
        className={`relative aspect-square w-full overflow-hidden rounded-xl ${styles.image}`}
      >
        {badge && (
          <span className="absolute start-0 top-2 z-10 rounded-e-lg bg-brand px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
            {badge}
          </span>
        )}

        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 196px, 224px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col pt-3 text-start">
        <p className={`line-clamp-1 text-[11px] ${styles.category}`}>
          {product.category}
        </p>
        <h3
          className={`mt-1 line-clamp-2 min-h-10 text-sm font-bold leading-5 ${styles.title}`}
        >
          {product.name}
        </h3>

        <div className="mt-auto pt-2">
          {hasDiscount && product.discount && (
            <div className="mb-1 flex flex-wrap items-center gap-2">
              {product.originalPrice != null && (
                <span className={`text-xs line-through ${styles.originalPrice}`}>
                  {formatPrice(product.originalPrice, locale)}
                </span>
              )}
              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${styles.discountChip}`}
              >
                {t("percentOff", { discount: format.number(product.discount) })}
              </span>
            </div>
          )}

          <p className={`text-sm font-extrabold ${styles.price}`}>
            {formatPrice(product.price, locale)}
          </p>

          <div className="mt-2 flex min-h-5 items-center">
            {hasFreeShipping && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold ${styles.freeShipping}`}
              >
                <Truck aria-hidden="true" className="size-3.5" />
                {t("freeShipping")}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
