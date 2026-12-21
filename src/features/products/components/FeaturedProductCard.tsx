"use client";

import { useMemo } from "react";
import Image from "next/image";
import { Flame } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import StarRating from "@/components/StarRating";
import CountdownTimer from "@/components/CountdownTimer";
import { formatPrice, getTargetDate, type Locale } from "@/utils/format";
import type { Product } from "@/features/products/types/product";

interface FeaturedProductCardProps {
  product: Product;
}

export default function FeaturedProductCard({ product }: FeaturedProductCardProps) {
  // Locale-aware formatting and catalog labels; parent grid is already client-rendered
  const locale = useLocale() as Locale;
  const t = useTranslations("product");
  // Shared mock deadline keeps the featured countdown consistent with regular cards.
  // Memoized so CountdownTimer's interval effect isn't reset on every parent render.
  const targetDate = useMemo(() => getTargetDate(), []);

  return (
    <div className="relative flex flex-col items-center bg-white dark:bg-neutral-800 rounded-xl border-2 shadow dark:border-neutral-500 p-6 h-full">
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400">
          <Flame aria-hidden="true" className="size-3.5" />
          {t("featuredDeal")}
        </span>
      </div>

      <Link
        href={`/product/${product.slug}`}
        className="relative w-full max-w-70 h-50 mb-4"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-contain"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
      </Link>

      <div className="w-full text-center flex-1 flex flex-col justify-center">
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{product.category}</p>
        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 leading-6 mb-3 min-h-12">
          {product.name}
        </h3>

        <div className="flex items-center justify-center gap-2 mb-2">
          {product.discount && product.originalPrice && (
            <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
              {formatPrice(product.originalPrice, locale)}
            </span>
          )}
          <span className="text-lg font-bold text-red-600 dark:text-red-400">
            {formatPrice(product.price, locale)}
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 mb-4">
          <StarRating rating={product.rating} ratingCount={product.ratingCount} />
        </div>

        <div className="border-t border-gray-100 dark:border-gray-700 pt-3 mt-2">
          {/* Limited-time offer countdown */}
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            {t("hurryUp")}
          </p>
          <div className="flex justify-center">
            <CountdownTimer targetDate={targetDate} />
          </div>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
          {t("offerRemaining")}
        </p>
      </div>
    </div>
  );
}
