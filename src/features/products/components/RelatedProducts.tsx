import { getTranslations } from "next-intl/server";

import type { Product } from "../types/product";
import ProductCard from "./ProductCard";

type Props = {
  products: Product[];
};

export default async function RelatedProducts({ products }: Props) {
  if (products.length === 0) return null;

  const t = await getTranslations("product");

  const cardClassName =
    products.length >= 4
      ? "w-[220px] max-w-[calc(50%-0.375rem)] shrink-0 md:max-w-[calc(25%-0.5625rem)]"
      : "w-[220px] max-w-[calc(50%-0.375rem)] shrink-0";

  return (
    <section
      aria-labelledby="related-products-title"
      className="mx-auto mt-6 rounded-2xl bg-white px-4 py-5 shadow-sm ring-1 ring-gray-200/80 backdrop-blur-md sm:py-6 dark:bg-neutral-900 dark:ring-white/[0.14]"
    >
      <h2
        id="related-products-title"
        className="text-base font-bold text-gray-900 sm:text-lg dark:text-gray-100"
      >
        {t("relatedProducts")}
      </h2>

      {/* Flex follows the document direction: right-aligned in RTL, left-aligned in LTR. */}
      <div className="mt-4 flex flex-wrap justify-start gap-3">
        {products.map((product) => (
          <div key={product.id} className={cardClassName}>
            <ProductCard product={product} compact />
          </div>
        ))}
      </div>
    </section>
  );
}
