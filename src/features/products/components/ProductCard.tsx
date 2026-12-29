"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import StarRating from "@/components/StarRating";
import { cn } from "@/lib/utils";
import { formatPrice, type Locale } from "@/utils/format";
import type { Product } from "@/features/products/types/product";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export default function ProductCard({
  product,
  compact = false,
}: ProductCardProps) {
  // Locale-aware formatting and catalog labels; parent grid is already client-rendered
  const locale = useLocale() as Locale;
  const t = useTranslations("product");
  return (
    // locale-aware Link keeps the /[locale] prefix; plain next/link would drop it
    <Link
      href={`/product/${product.slug}`}
      className={cn(
        "group flex flex-col bg-white dark:bg-neutral-900 rounded-xl border shadow-md dark:border-neutral-800 transition-all duration-300 hover:shadow-md h-full",
        compact ? "p-3 shadow-sm sm:p-3.5" : "p-4"
      )}
    >
      <div
        className={cn(
          "relative mx-auto aspect-square w-full overflow-hidden",
          compact
            ? "mb-2 max-w-[136px] rounded-lg sm:max-w-[158px]"
            : "mb-3 max-w-64 rounded-xl"
        )}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover"
          sizes={
            compact
              ? "(max-width: 640px) 136px, 158px"
              : "(max-width: 768px) 50vw, 25vw"
          }
        />
      </div>

      <div className="w-full text-start flex flex-col flex-1">
        <p
          className={cn(
            "text-gray-500 dark:text-gray-400",
            compact ? "mb-0.5 text-xs" : "mb-1 text-xs"
          )}
        >
          {product.category}
        </p>
        <h3
          className={cn(
            "font-bold text-gray-900 dark:text-gray-100 leading-5 line-clamp-2",
            compact
              ? "mb-1.5 min-h-10 text-sm"
              : "mb-2 min-h-10 text-sm"
          )}
        >
          {product.name}
        </h3>

        <div className={cn("mt-auto", compact ? "pt-1.5" : "pt-2")}>
          <div
            className={cn(
              "flex items-center justify-between",
              compact ? "mb-0.5" : "mb-1"
            )}
          >
            <span
              className={cn(
                "text-gray-500 dark:text-gray-400",
                compact ? "text-xs" : "text-[11px]"
              )}
            >
              ({product.ratingCount} {t("ratings")})
            </span>
          </div>
          <div
            className={cn(
              "flex items-center justify-between",
              compact && "gap-1.5"
            )}
          >
            <StarRating rating={product.rating} size={compact ? 13 : 14} />
            <span
              className={cn(
                "font-bold text-gray-900 dark:text-gray-100",
                compact ? "text-[13px]" : "text-sm"
              )}
            >
              {formatPrice(product.price, locale)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
