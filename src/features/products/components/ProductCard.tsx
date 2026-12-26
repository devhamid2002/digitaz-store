"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import StarRating from "@/components/StarRating";
import { formatPrice, type Locale } from "@/utils/format";
import type { Product } from "@/features/products/types/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // Locale-aware formatting and catalog labels; parent grid is already client-rendered
  const locale = useLocale() as Locale;
  const t = useTranslations("product");
  return (
    // locale-aware Link keeps the /[locale] prefix; plain next/link would drop it
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col bg-white dark:bg-neutral-900 rounded-xl border shadow-md dark:border-neutral-800 p-4 transition-all duration-300 hover:shadow-md h-full"
    >
      <div className="relative mx-auto mb-3 aspect-square w-full max-w-64 overflow-hidden rounded-xl">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
      </div>

      <div className="w-full text-start flex flex-col flex-1">
        <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">
          {product.category}
        </p>
        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 leading-5 mb-2 line-clamp-2 min-h-10">
          {product.name}
        </h3>

        <div className="mt-auto pt-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              ({product.ratingCount} {t("ratings")})
            </span>
          </div>
          <div className="flex items-center justify-between">
            <StarRating rating={product.rating} />
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {formatPrice(product.price, locale)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
